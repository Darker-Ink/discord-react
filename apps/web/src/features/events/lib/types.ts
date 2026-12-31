import type { APIGuild, APIGuildScheduledEvent, Snowflake } from 'discord-api-types/v10';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { Person } from '@/shared/lib/userNames';

/** What's different about one event of a series. Null times are the ones the series has. */
export interface EventException {
  event_exception_id: Snowflake;
  event_id: Snowflake;
  guild_id: Snowflake;
  scheduled_start_time: string | null;
  scheduled_end_time: string | null;
  is_canceled: boolean;
}

export type ScheduledEvent = APIGuildScheduledEvent & {
  guild_scheduled_event_exceptions?: EventException[];
};

export type EventGuild = Pick<APIGuild, 'id' | 'name' | 'icon'> &
  Partial<Pick<APIGuild, 'features' | 'vanity_url_code'>>;

/** What's needed to create or edit an event. */
export interface EventFormData {
  guild: EventGuild;

  /** The voice and stage channels they can create events in. */
  channels?: ChannelSummary[];

  /** They can create events that aren't in a channel. */
  canCreateExternal?: boolean;

  /** The channel to create an invite for when an event isn't in one. Leave it out when they can't create invites. */
  inviteChannelId?: string;
}

/** The answers of the user who's logged in. The answer for one event of a series goes before the one for the series. */
export interface EventRsvp {
  series: boolean;
  occurrences: Record<Snowflake, boolean>;
}

/** An event with what's needed to show it and act on it. */
export interface EventDetails extends EventFormData {
  event: ScheduledEvent;
  channel?: ChannelSummary;
  creator?: Person;
  rsvp?: EventRsvp;

  /** They haven't seen it in the list before. */
  isNew?: boolean;

  canManage?: boolean;
  canConnect?: boolean;

  /** The user is in the event's channel right now. */
  isJoined?: boolean;

  /** Joins the event's channel, or goes there when they're already in it. */
  onJoinChannel?: () => void;
}
