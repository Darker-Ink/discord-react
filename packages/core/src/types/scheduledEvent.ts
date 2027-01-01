import type {
  APIGuildMember,
  APIGuildScheduledEvent,
  APIGuildScheduledEventRecurrenceRule,
  APIUser,
} from 'discord-api-types/v10';
import type { RsvpResponse } from '@core/constants';

export type RecurrenceRule = APIGuildScheduledEventRecurrenceRule;

/** What's different about one event of a series. Null times are the ones the series has. */
export interface EventException {
  /** Also the id of the occurrence. */
  event_exception_id: string;

  event_id: string;
  guild_id: string;
  scheduled_start_time: string | null;
  scheduled_end_time: string | null;
  is_canceled: boolean;
}

export type ScheduledEvent = APIGuildScheduledEvent & {
  guild_scheduled_event_exceptions?: EventException[];

  /** Why Discord sent the update, when it's for a notification. 1 is that it starts. */
  notification_type?: number | null;
};

/** Someone's answer to an event. */
export interface EventUser {
  guild_scheduled_event_id: string;

  /** For one event of a series. */
  guild_scheduled_event_exception_id?: string | null;

  user_id: string;
  response: RsvpResponse;

  /** Only in the list of everyone who's interested. */
  user?: APIUser;

  member?: APIGuildMember;
}

/** Someone's answers by occurrence. Those go before the one for the series. */
export interface EventRsvp {
  series: boolean;
  occurrences: Record<string, boolean>;
}
