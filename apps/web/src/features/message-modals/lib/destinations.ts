import { ChannelType, Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIGuild } from 'discord-api-types/v10';
import type { StatusType } from 'discord-mana';
import { getChannelLabel, isThread, type ChannelSummary } from '@/shared/lib/channels';
import { getDisplayName, getDisplayNames, getUserTag, type Person } from '@/shared/lib/names';

/** What the input works with until a place with a channel is picked. */
export const NO_CHANNEL: Channel = { id: '1', type: ChannelType.DM };

export interface UserDestination {
  type: 'user';
  user: Person;
  status?: StatusType;

  /** Left out when there's no DM yet. It's created when something is sent. */
  channelId?: string;
}

export interface GroupDestination {
  type: 'group';
  channel: Pick<ChannelSummary, 'id' | 'name'> & { icon?: string | null };
  recipients: Person[];
}

export interface ChannelDestination {
  type: 'channel';
  channel: ChannelSummary & { rate_limit_per_user?: number; last_message_id?: string | null };
  guild?: Pick<APIGuild, 'id' | 'name' | 'icon'>;

  /** For threads and forum posts. */
  parent?: ChannelSummary;

  /** What they can do in it. Nothing is checked without this. */
  permissions?: bigint;
}

export type Destination = UserDestination | GroupDestination | ChannelDestination;

export const getDestinationId = (destination: Destination) => {
  return destination.type === 'user' ? destination.user.id : destination.channel.id;
};

/** Its name in a sentence, with a # for text channels. */
export const getDestinationLabel = (destination: Destination) => {
  const { type } = destination;

  return type === 'channel' && !isThread(destination.channel.type)
    ? getChannelLabel(destination.channel)
    : getDestinationName(destination);
};

/** "Nelly, Phibi, Cap, and 2 others" */
const describePeople = (people: Person[]) => {
  const [first, second, third, ...others] = people.map((user) => getDisplayName(user));

  if (!first) {
    return;
  }

  if (!second) {
    return first;
  }

  if (!third) {
    return intl.formatToPlainString(t.USER_SUMMARY_TWO, { first, second });
  }

  if (others.length === 0) {
    return intl.formatToPlainString(t.USER_SUMMARY_THREE, { first, second, third });
  }

  return intl.formatToPlainString(t.USER_SUMMARY_MANY, { first, second, third, count: others.length });
};

export const getDestinationName = (destination: Destination) => {
  switch (destination.type) {
    case 'user':
      return getDisplayName(destination.user);

    case 'group':
      return destination.channel.name || getDisplayNames(destination.recipients);

    case 'channel':
      return destination.channel.name ?? '';
  }
};

/** What's under its name. */
export const getDestinationPlace = (destination: Destination) => {
  switch (destination.type) {
    case 'user':
      return getUserTag(destination.user);

    case 'group':
      return destination.channel.name ? describePeople(destination.recipients) : undefined;

    case 'channel':
      return (destination.parent ?? destination.guild)?.name ?? undefined;
  }
};

/** A second message right after the first one isn't possible in slowmode, unless they can skip it. */
export const hasSlowmode = (destination: Destination) => {
  if (destination.type !== 'channel' || !destination.channel.rate_limit_per_user) {
    return false;
  }

  return ((destination.permissions ?? 0n) & Permissions.BypassSlowmode) === 0n;
};
