import type { Loadable } from '@core/lib';
import type { EventUser, ScheduledEvent } from '@core/types';

export interface ScheduledEventClientEvents {
  /** Everything a server has planned. */
  SCHEDULED_EVENTS_LOADED: { guildId: string; events: ScheduledEvent[] };

  /** The user's own answers in a server. */
  EVENT_RSVPS_LOADED: { userId: string; eventIds: string[]; answers: EventUser[] };

  /** The user's own answer to an event, before Discord knows it. Null takes it back. */
  EVENT_RSVP_CHANGE: { userId: string; eventId: string; occurrenceId: string | null; isInterested: boolean | null };

  /** How many people are interested in the series, and in some events of it. */
  EVENT_COUNTS_LOADED: { eventId: string; count: number; occurrenceCounts: Record<string, number> };

  /** `key` is from `getEventUsersKey`. */
  EVENT_USERS_CHANGE: { key: string; users: Loadable<EventUser[]> };
}
