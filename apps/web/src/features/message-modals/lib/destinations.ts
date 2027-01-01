import { PermissionFlagsBits, type APIGuild } from 'discord-api-types/v10';
import { MessageFlags, type APIMessage, type APIMessageSnapshot, type StatusType } from 'discord-mana';
import { getChannelLabel, isThread, type ChannelSummary } from '@/shared/lib/channels';
import { pluralize } from '@/shared/lib/pluralize';
import { getDisplayName, getDisplayNames, getUserTag, type Person } from '@/shared/lib/names';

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

const MAX_PEOPLE = 3;

/** "Nelly, Phibi, Cap, and 2 others" */
const describePeople = (people: Person[]) => {
  const names = getDisplayNames(people.slice(0, MAX_PEOPLE));
  const others = people.length - MAX_PEOPLE;

  return others > 0 ? `${names}, and ${pluralize(others, 'other')}` : names;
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

/** What the search looks through. */
const getSearchText = (destination: Destination) => {
  const name = getDestinationName(destination);

  switch (destination.type) {
    case 'user':
      return `${name} ${getUserTag(destination.user)}`;

    case 'group':
      return `${name} ${getDisplayNames(destination.recipients)}`;

    case 'channel':
      return `${name} ${destination.guild?.name ?? ''} ${destination.parent?.name ?? ''}`;
  }
};

export const searchDestinations = (destinations: Destination[], query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  return destinations.filter((destination) => {
    const text = getSearchText(destination).toLowerCase();

    return words.every((word) => text.includes(word));
  });
};

/** A second message right after the first one isn't possible in slowmode, unless they can skip it. */
export const hasSlowmode = (destination: Destination) => {
  if (destination.type !== 'channel' || !destination.channel.rate_limit_per_user) {
    return false;
  }

  const { permissions = 0n } = destination;

  return (permissions & (PermissionFlagsBits.ManageMessages | PermissionFlagsBits.ManageChannels)) === 0n;
};

const NEEDED_PERMISSIONS: {
  permission: bigint;
  isNeeded: (message: APIMessage | APIMessageSnapshot['message']) => boolean;
  problem: string;
}[] = [
  {
    permission: PermissionFlagsBits.AttachFiles,
    isNeeded: ({ attachments = [] }) => attachments.length > 0,
    problem: 'Attachments are disabled in this channel.',
  },
  {
    permission: PermissionFlagsBits.EmbedLinks,
    isNeeded: ({ embeds = [] }) => embeds.length > 0,
    problem: 'Embeds are disabled in this channel.',
  },
  {
    permission: PermissionFlagsBits.SendVoiceMessages,
    isNeeded: ({ flags = 0 }) => (flags & MessageFlags.IsVoiceMessage) !== 0,
    problem: 'Voice messages are disabled in this channel.',
  },
];

/** Why the message can't be forwarded there, or undefined when it can. */
export const getForwardProblem = (
  message: APIMessage,
  origin: Pick<ChannelSummary, 'nsfw'> | undefined,
  destination: Destination,
) => {
  if (origin?.nsfw && !(destination.type === 'channel' && destination.channel.nsfw)) {
    return 'Messages cannot be forwarded from age-restricted to unrestricted channels.';
  }

  if (destination.type !== 'channel' || destination.permissions === undefined) {
    return;
  }

  const { permissions } = destination;
  const contents = [message, ...(message.message_snapshots ?? []).map((snapshot) => snapshot.message)];

  const missing = NEEDED_PERMISSIONS.find(
    ({ permission, isNeeded }) => (permissions & permission) === 0n && contents.some(isNeeded),
  );

  return missing?.problem;
};
