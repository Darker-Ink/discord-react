import { RsvpResponse, ScheduledEventStatus } from '@core/constants';
import { omit, updateLoaded, type Loadable } from '@core/lib';
import {
  addRsvp,
  isInterestedInEvent,
  moveInterestedCounts,
  NO_RSVP,
  removeRsvp,
  type InterestedCounts,
} from '@core/scheduledEvents';
import type { EventRsvp, EventUser } from '@core/types';
import { createEventStore } from './createEventStore';

export interface EventRsvpsState {
  /** The known answers by event id, then user id. The user's own are only there once they're loaded. */
  rsvps: Record<string, Record<string, EventRsvp>>;

  /** By event id. */
  counts: Record<string, InterestedCounts>;

  /** Who's interested, by `getEventUsersKey`. */
  users: Record<string, Loadable<EventUser[]>>;
}

type Answer = Pick<
  EventUser,
  'guild_scheduled_event_id' | 'guild_scheduled_event_exception_id' | 'user_id' | 'response'
>;

export const getEventUsersKey = (eventId: string, occurrenceId: string | null = null) => {
  return occurrenceId ? `${eventId}/${occurrenceId}` : eventId;
};

const setRsvp = (state: EventRsvpsState, eventId: string, userId: string, before: EventRsvp, after: EventRsvp) => {
  const counts = state.counts[eventId];

  return {
    rsvps: { ...state.rsvps, [eventId]: { ...state.rsvps[eventId], [userId]: after } },
    counts: counts ? { ...state.counts, [eventId]: moveInterestedCounts(counts, before, after) } : state.counts,
  };
};

const addAnswer = (state: EventRsvpsState, answer: Answer) => {
  const { guild_scheduled_event_id: eventId, user_id: userId } = answer;
  const known = state.rsvps[eventId]?.[userId];
  const after = addRsvp(known, answer);

  // Without the new answer it's what they must have had before.
  const before = known ?? removeRsvp(after, answer.guild_scheduled_event_exception_id ?? null);

  return setRsvp(state, eventId, userId, before, after);
};

const removeAnswer = (state: EventRsvpsState, answer: Answer) => {
  const { guild_scheduled_event_id: eventId, guild_scheduled_event_exception_id: id, user_id: userId } = answer;
  const occurrenceId = id ?? null;
  const before = state.rsvps[eventId]?.[userId] ?? addRsvp(undefined, answer);
  const after = removeRsvp(before, occurrenceId);
  const key = getEventUsersKey(eventId, occurrenceId);

  return {
    ...setRsvp(state, eventId, userId, before, after),
    users: isInterestedInEvent(after, occurrenceId)
      ? state.users
      : updateLoaded(state.users, key, (users) => users.filter((user) => user.user_id !== userId)),
  };
};

const forget = ({ rsvps, counts, users }: EventRsvpsState, eventId: string): EventRsvpsState => ({
  rsvps: omit(rsvps, eventId),
  counts: omit(counts, eventId),
  users: omit(users, ...Object.keys(users).filter((key) => key === eventId || key.startsWith(`${eventId}/`))),
});

/** Who's interested in scheduled events. */
export const createEventRsvpsStore = createEventStore<EventRsvpsState>({
  initialState: { rsvps: {}, counts: {}, users: {} },
  handlers: {
    EVENT_RSVPS_LOADED: ({ rsvps }, { userId, eventIds, answers }) => {
      const loaded = { ...rsvps };

      for (const eventId of eventIds) {
        const own = answers.filter(({ guild_scheduled_event_id: id }) => id === eventId);

        loaded[eventId] = { ...loaded[eventId], [userId]: own.reduce(addRsvp, NO_RSVP) };
      }

      return { rsvps: loaded };
    },

    EVENT_COUNTS_LOADED: ({ counts }, { eventId, count, occurrenceCounts }) => {
      const missing = Object.entries(occurrenceCounts).map(([id, occurrenceCount]) => [id, count - occurrenceCount]);

      return {
        counts: {
          ...counts,
          [eventId]: { series: count, missing: { ...counts[eventId]?.missing, ...Object.fromEntries(missing) } },
        },
      };
    },

    EVENT_USERS_CHANGE: ({ users }, { key, users: change }) => ({ users: { ...users, [key]: change } }),

    EVENT_RSVP_CHANGE: (state, { userId, eventId, occurrenceId, isInterested }) => {
      const answer = {
        guild_scheduled_event_id: eventId,
        guild_scheduled_event_exception_id: occurrenceId,
        user_id: userId,
        response: isInterested ? RsvpResponse.Interested : RsvpResponse.Uninterested,
      };

      return isInterested === null ? removeAnswer(state, answer) : addAnswer(state, answer);
    },

    GUILD_SCHEDULED_EVENT_USER_ADD: addAnswer,

    GUILD_SCHEDULED_EVENT_USER_REMOVE: removeAnswer,

    GUILD_SCHEDULED_EVENT_UPDATE: (state, { id, status }) => {
      return status === ScheduledEventStatus.Completed || status === ScheduledEventStatus.Canceled
        ? forget(state, id)
        : state;
    },

    GUILD_SCHEDULED_EVENT_DELETE: (state, { id }) => forget(state, id),
    LOGOUT: () => ({ rsvps: {}, counts: {}, users: {} }),
  },
});
