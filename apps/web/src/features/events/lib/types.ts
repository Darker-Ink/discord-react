import type { ScheduledEvent } from '@discord/core';
import type { APIGuild } from 'discord-api-types/v10';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { Person } from '@/shared/lib/names';

export type { ScheduledEvent };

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

/** An event with what's needed to show it and act on it. */
export interface EventDetails extends EventFormData {
  event: ScheduledEvent;
  channel?: ChannelSummary;
  creator?: Person;

  /** They haven't seen it in the list before. */
  isNew?: boolean;

  canManage?: boolean;
  canConnect?: boolean;
}
