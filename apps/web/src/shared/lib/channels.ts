import { THREAD_TYPES, VOCAL_CHANNEL_TYPES } from '@discord/core';
import { ChannelType, PermissionFlagsBits, type APIOverwrite } from 'discord-api-types/v10';

/** The parts of a channel or thread that pickers and modals show. */
export interface ChannelSummary {
  id: string;
  type: ChannelType;
  name?: string | null;
  guild_id?: string;
  parent_id?: string | null;
  nsfw?: boolean;
  flags?: number;

  /** The game's chat that the channel is linked to. */
  linked_lobby?: { application_id: string; lobby_id: string };

  permission_overwrites?: APIOverwrite[];
}

const TEXT_LIKE_TYPES = new Set([
  ChannelType.GuildText,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildForum,
  ChannelType.GuildMedia,
]);

/** Channels whose names are lowercase with dashes, like #new-channel. */
export const isTextLike = (type: ChannelType) => TEXT_LIKE_TYPES.has(type);

export const isThread = (type: ChannelType) => THREAD_TYPES.has(type);

export const isVocal = (type: ChannelType) => VOCAL_CHANNEL_TYPES.has(type);

/** The name to use in a sentence: #general, "a thread" or Lounge. */
export const getChannelLabel = ({ type, name }: Pick<ChannelSummary, 'type' | 'name'>) => {
  if (isTextLike(type)) {
    return `#${name}`;
  }

  return isThread(type) ? `"${name}"` : (name ?? '');
};

/** What a channel's name becomes while it's typed. */
export const formatChannelName = (type: ChannelType, name: string) => {
  if (!isTextLike(type)) {
    return name;
  }

  return name
    .replace(/[\s~-]+/g, '-')
    .replace(/^-+/, '')
    .replace(/[\\'!"#$%&()*+,./:;<=>?@[\]^`{|}]/g, '')
    .toLowerCase();
};

const deniesEveryone = ({ guild_id, permission_overwrites }: ChannelSummary, permission: bigint) => {
  const overwrite = permission_overwrites?.find(({ id }) => id === guild_id);

  return overwrite !== undefined && (BigInt(overwrite.deny) & permission) !== 0n;
};

/** Only some members and roles can see it, or join it when it's a voice channel. */
export const isPrivateChannel = (channel: ChannelSummary) =>
  deniesEveryone(channel, PermissionFlagsBits.ViewChannel) ||
  (isVocal(channel.type) && deniesEveryone(channel, PermissionFlagsBits.Connect));
