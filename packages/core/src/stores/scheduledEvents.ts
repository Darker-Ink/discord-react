import { ScheduledEventStatus } from '@core/constants';
import { keyById, omit } from '@core/lib';
import type { EventException, ScheduledEvent } from '@core/types';
import { createEventStore } from './createEventStore';

export interface ScheduledEventsState {
  /** Events of servers that didn't end yet. */
  scheduledEvents: Record<string, ScheduledEvent>;
}

const ENDED = new Set([ScheduledEventStatus.Completed, ScheduledEventStatus.Canceled]);

const setEvent = ({ scheduledEvents }: ScheduledEventsState, event: ScheduledEvent) => ({
  scheduledEvents: ENDED.has(event.status)
    ? omit(scheduledEvents, event.id)
    : { ...scheduledEvents, [event.id]: event },
});

const changeExceptions = (
  { scheduledEvents }: ScheduledEventsState,
  eventId: string,
  change: (exceptions: EventException[]) => EventException[],
) => {
  const event = scheduledEvents[eventId];

  return event
    ? {
        scheduledEvents: {
          ...scheduledEvents,
          [eventId]: {
            ...event,
            guild_scheduled_event_exceptions: change(event.guild_scheduled_event_exceptions ?? []),
          },
        },
      }
    : { scheduledEvents };
};

const setException = (state: ScheduledEventsState, exception: EventException) => {
  return changeExceptions(state, exception.event_id, (exceptions) => [
    ...exceptions.filter(({ event_exception_id: id }) => id !== exception.event_exception_id),
    exception,
  ]);
};

const removeGuild = ({ scheduledEvents }: ScheduledEventsState, guildId: string) => {
  return keyById(Object.values(scheduledEvents).filter((event) => event.guild_id !== guildId));
};

export const createScheduledEventsStore = createEventStore<ScheduledEventsState>({
  initialState: { scheduledEvents: {} },
  handlers: {
    READY: (_state, { guilds }) => ({ scheduledEvents: keyById(guilds.flatMap((guild) => guild.scheduledEvents)) }),

    GUILD_CREATE: (state, { guild, scheduledEvents }) => ({
      scheduledEvents: { ...removeGuild(state, guild.id), ...keyById(scheduledEvents) },
    }),

    GUILD_DELETE: (state, { id }) => ({ scheduledEvents: removeGuild(state, id) }),

    SCHEDULED_EVENTS_LOADED: (state, { guildId, events }) => ({
      scheduledEvents: { ...removeGuild(state, guildId), ...keyById(events) },
    }),

    GUILD_SCHEDULED_EVENT_CREATE: setEvent,
    GUILD_SCHEDULED_EVENT_UPDATE: setEvent,

    GUILD_SCHEDULED_EVENT_DELETE: ({ scheduledEvents }, { id }) => ({ scheduledEvents: omit(scheduledEvents, id) }),

    GUILD_SCHEDULED_EVENT_EXCEPTION_CREATE: setException,
    GUILD_SCHEDULED_EVENT_EXCEPTION_UPDATE: setException,

    GUILD_SCHEDULED_EVENT_EXCEPTION_DELETE: (state, { event_id: eventId, event_exception_id: exceptionId }) => {
      return changeExceptions(state, eventId, (exceptions) => {
        return exceptions.filter(({ event_exception_id: id }) => id !== exceptionId);
      });
    },

    GUILD_SCHEDULED_EVENT_EXCEPTIONS_DELETE: (state, { event_id: eventId }) => {
      return changeExceptions(state, eventId, () => []);
    },

    LOGOUT: () => ({ scheduledEvents: {} }),
  },
});
