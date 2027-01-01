import { GuildScheduledEventEntityType, GuildScheduledEventPrivacyLevel } from 'discord-api-types/v10';
import { MAX_COUNTED_OCCURRENCES, RsvpResponse, Routes, ScheduledEventStatus } from '@core/constants';
import { chunk } from '@core/lib';
import {
  findEventException,
  getOccurrenceDate,
  getPlannedEventSchedule,
  hasOccurrenceRsvp,
  NO_RSVP,
  type EventSchedule,
} from '@core/scheduledEvents';
import { getEventUsersKey } from '@core/stores';
import type { EventException, EventUser, RecurrenceRule, ScheduledEvent } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';
import type { createStageActions } from './stages';

type EventReference = Pick<ScheduledEvent, 'id' | 'guild_id'>;

/** What people fill in. Everything is needed for a new event. */
export interface ScheduledEventDetails {
  name: string;
  description?: string | null;

  /** A data URI. Null removes it, and leaving it out keeps the one that's there. */
  image?: string | null;

  privacy_level?: GuildScheduledEventPrivacyLevel;
  scheduled_start_time: string;
  scheduled_end_time?: string | null;
  entity_type: GuildScheduledEventEntityType;

  /** Null for an event outside of Discord, which needs a location and an end instead. */
  channel_id: string | null;

  entity_metadata?: { location?: string } | null;

  recurrence_rule?: RecurrenceRule | null;
}

interface CountsResponse {
  guild_scheduled_event_count: number;
  guild_scheduled_event_exception_counts?: Record<string, number>;
}

type ExceptionTimes = Pick<EventException, 'scheduled_start_time' | 'scheduled_end_time'>;

const USERS_LIMIT = 100;

/** Null when it's the time the series has. */
const getChangedTime = (time: Date | null, planned: Date | null) => {
  return time && time.getTime() !== planned?.getTime() ? time.toISOString() : null;
};

/** An `occurrenceId` is for one event of a series. Without one it's for all of them, or an event that happens once. */
export const createScheduledEventActions = (
  context: ActionContext,
  stages: Pick<ReturnType<typeof createStageActions>, 'start'>,
) => {
  const { rest, dispatcher, stores } = context;

  const getViewerId = () => stores.currentUser.getState().user?.id ?? '';

  const update = ({ id, guild_id: guildId }: EventReference, body: object) => {
    return rest.patch<ScheduledEvent>(Routes.guilds.scheduledEvent(guildId, id), { body });
  };

  const setStatus = (event: EventReference, status: ScheduledEventStatus) => update(event, { status });

  const deleteException = ({ id, guild_id: guildId }: EventReference, occurrenceId: string) => {
    return rest.delete(Routes.guilds.eventException(guildId, id, occurrenceId));
  };

  const saveException = async (
    event: ScheduledEvent,
    occurrenceId: string,
    times: ExceptionTimes,
    isCanceled: boolean,
  ) => {
    const { scheduled_start_time: start, scheduled_end_time: end } = times;

    if (findEventException(event, occurrenceId)) {
      await rest.patch(Routes.guilds.eventException(event.guild_id, event.id, occurrenceId), {
        body: { scheduled_start_time: start, scheduled_end_time: end, is_canceled: isCanceled },
      });
    } else {
      await rest.post(Routes.guilds.eventExceptions(event.guild_id, event.id), {
        body: {
          original_scheduled_start_time: getOccurrenceDate(occurrenceId).toISOString(),

          // A new one leaves out what stays as planned.
          scheduled_start_time: start ?? undefined,
          scheduled_end_time: end ?? undefined,
          is_canceled: isCanceled,
        },
      });
    }
  };

  const getExceptionTimes = (event: ScheduledEvent, occurrenceId: string): ExceptionTimes => {
    return findEventException(event, occurrenceId) ?? { scheduled_start_time: null, scheduled_end_time: null };
  };

  const loadUsers = createLoader<EventUser[]>(context, {
    get: (key) => stores.eventRsvps.getState().users[key],
    set: (key, users) => dispatcher.dispatch('EVENT_USERS_CHANGE', { key, users }),

    request: (key) => {
      const [eventId = '', occurrenceId] = key.split('/');
      const guildId = stores.scheduledEvents.getState().scheduledEvents[eventId]?.guild_id ?? '';

      return rest.get(Routes.guilds.eventUsers(guildId, eventId, occurrenceId), {
        // Without the last one it's a list of users, and not of their answers.
        query: { limit: USERS_LIMIT, with_member: true, upgrade_response_type: true },
      });
    },
  });

  /** Shows the new answer at once, and the old one again when Discord refuses it. */
  const changeRsvp = async (
    { id: eventId, guild_id: guildId }: EventReference,
    occurrenceId: string | null,
    isInterested: boolean | null,
  ) => {
    const userId = getViewerId();
    const { series, occurrences } = stores.eventRsvps.getState().rsvps[eventId]?.[userId] ?? NO_RSVP;
    const before = occurrenceId ? (occurrences[occurrenceId] ?? null) : series || null;
    const path = Routes.guilds.ownEventUser(guildId, eventId, occurrenceId ?? undefined);

    const show = (answer: boolean | null) => {
      dispatcher.dispatch('EVENT_RSVP_CHANGE', { userId, eventId, occurrenceId, isInterested: answer });
    };

    show(isInterested);

    try {
      await (isInterested === null
        ? rest.delete(path)
        : rest.put(path, { body: { response: isInterested ? RsvpResponse.Interested : RsvpResponse.Uninterested } }));
    } catch (error) {
      show(before);

      throw error;
    }
  };

  /** Events, and single ones of a series, whose counts are here or on their way. The gateway keeps them up to date. */
  const countedKeys = new Set<string>();

  dispatcher.subscribe('READY', () => countedKeys.clear());

  return {
    /** Gets a server's events again. The gateway keeps them up to date, so there's rarely a need for it. */
    loadAll: async (guildId: string) => {
      const events = await rest.get<ScheduledEvent[]>(Routes.guilds.scheduledEvents(guildId));

      dispatcher.dispatch('SCHEDULED_EVENTS_LOADED', { guildId, events });

      return events;
    },

    /** Gets an event from a link. It can be over, or of a server that the user isn't in. */
    load: async (guildId: string, eventId: string) => {
      const event = await rest.get<ScheduledEvent>(Routes.guilds.scheduledEvent(guildId, eventId));

      dispatcher.dispatch('GUILD_SCHEDULED_EVENT_UPDATE', event);

      return event;
    },

    /** Gets the user's own answers to a server's events. */
    loadOwnRsvps: async (guildId: string) => {
      const answers = await rest.get<EventUser[]>(Routes.me.scheduledEvents, { query: { guild_ids: [guildId] } });
      const events = Object.values(stores.scheduledEvents.getState().scheduledEvents);

      dispatcher.dispatch('EVENT_RSVPS_LOADED', {
        userId: getViewerId(),
        eventIds: events.filter(({ guild_id: id }) => id === guildId).map(({ id }) => id),
        answers,
      });
    },

    /** Gets how many people are interested. Discord sends changes, but never the number. Known ones are skipped. */
    loadCounts: async ({ id: eventId, guild_id: guildId }: EventReference, occurrenceIds: string[] = []) => {
      const getKey = (occurrenceId: string) => getEventUsersKey(eventId, occurrenceId);
      const unknownIds = occurrenceIds.filter((id) => !countedKeys.has(getKey(id)));

      // Every answer has the count of the whole series too.
      if (unknownIds.length === 0 && countedKeys.has(eventId)) {
        return;
      }

      const idGroups = unknownIds.length > 0 ? chunk(unknownIds, MAX_COUNTED_OCCURRENCES) : [[]];

      await Promise.all(
        idGroups.map(async (ids) => {
          const keys = [eventId, ...ids.map(getKey)];

          keys.forEach((key) => countedKeys.add(key));

          try {
            const counts = await rest.get<CountsResponse>(Routes.guilds.eventUserCounts(guildId, eventId), {
              query: { guild_scheduled_event_exception_ids: ids },
            });

            dispatcher.dispatch('EVENT_COUNTS_LOADED', {
              eventId,
              count: counts.guild_scheduled_event_count,
              occurrenceCounts: counts.guild_scheduled_event_exception_counts ?? {},
            });
          } catch (error) {
            keys.forEach((key) => countedKeys.delete(key));

            throw error;
          }
        }),
      );
    },

    /** Gets the first hundred people who are interested. */
    loadUsers: (eventId: string, occurrenceId: string | null = null) => {
      return loadUsers(getEventUsersKey(eventId, occurrenceId), { force: true });
    },

    create: (guildId: string, details: ScheduledEventDetails) => {
      return rest.post<ScheduledEvent>(Routes.guilds.scheduledEvents(guildId), {
        body: { privacy_level: GuildScheduledEventPrivacyLevel.GuildOnly, ...details },
      });
    },

    update: (event: EventReference, details: Partial<ScheduledEventDetails>) => update(event, details),

    /** Starts an event. One in a stage channel also opens the stage. */
    start: async (event: ScheduledEvent, { notifyEveryone }: { notifyEveryone?: boolean } = {}) => {
      if (event.entity_type === GuildScheduledEventEntityType.StageInstance) {
        await stages.start(event.channel_id, { topic: event.name, notifyEveryone, eventId: event.id });
      } else {
        await setStatus(event, ScheduledEventStatus.Active);
      }
    },

    end: (event: EventReference) => setStatus(event, ScheduledEventStatus.Completed),

    cancel: ({ id, guild_id: guildId }: EventReference) => rest.delete(Routes.guilds.scheduledEvent(guildId, id)),

    /** Moves one event of a series. */
    updateOccurrence: async (event: ScheduledEvent, occurrenceId: string, { start, end }: EventSchedule) => {
      const planned = getPlannedEventSchedule(event, occurrenceId);
      const exception = findEventException(event, occurrenceId);

      const times = {
        scheduled_start_time: getChangedTime(start, planned.start),
        scheduled_end_time: getChangedTime(end, planned.end),
      };

      if (times.scheduled_start_time || times.scheduled_end_time || exception?.is_canceled) {
        await saveException(event, occurrenceId, times, exception?.is_canceled ?? false);
      } else if (exception) {
        await deleteException(event, occurrenceId);
      }
    },

    cancelOccurrence: (event: ScheduledEvent, occurrenceId: string) => {
      return saveException(event, occurrenceId, getExceptionTimes(event, occurrenceId), true);
    },

    restoreOccurrence: async (event: ScheduledEvent, occurrenceId: string) => {
      const times = getExceptionTimes(event, occurrenceId);

      if (times.scheduled_start_time || times.scheduled_end_time) {
        await saveException(event, occurrenceId, times, false);
      } else {
        await deleteException(event, occurrenceId);
      }
    },

    /** Switches between interested and not interested. */
    toggleRsvp: (event: EventReference, occurrenceId: string | null = null) => {
      const rsvp = stores.eventRsvps.getState().rsvps[event.id]?.[getViewerId()] ?? NO_RSVP;

      // An answer for one event is always the opposite of the one for the series, so it's just taken back.
      const hasAnswer = occurrenceId ? hasOccurrenceRsvp(rsvp, occurrenceId) : rsvp.series;

      return changeRsvp(event, occurrenceId, hasAnswer ? null : !rsvp.series);
    },
  };
};
