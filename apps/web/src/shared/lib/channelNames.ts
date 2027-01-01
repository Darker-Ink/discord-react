import { ChannelType, isPrivateChannel, isThread, type Channel, type User } from '@discord-react/core';
import { client } from './client';
import { getPrivateChannelName } from './names';

const { relationships, users } = client.stores;

const HASH_TYPES = new Set<ChannelType>([
  ChannelType.GuildText,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildForum,
  ChannelType.GuildMedia,
]);

interface Recipients {
  /** The other people in a DM or group DM. */
  users: (User | undefined)[];

  /** What the user calls the other person in a DM. */
  nickname: string | null | undefined;
}

/** The name without a `#` or `@`. DMs have the name of the other person, or the nickname the user gave them. */
export const nameChannel = (channel: Channel, recipients: Recipients) => {
  if (!isPrivateChannel(channel)) {
    return channel.name ?? '';
  }

  return (channel.type === ChannelType.DM && recipients.nickname) || getPrivateChannelName(channel, recipients.users);
};

/** A channel's name the way it's written in text: `#general`, `@Alice` or `"My thread"`. */
export const formatNameOf = (channel: Channel, name: string) => {
  if (isThread(channel)) {
    return `"${name}"`;
  }

  if (HASH_TYPES.has(channel.type)) {
    return `#${name}`;
  }

  return channel.type === ChannelType.DM ? `@${name}` : name;
};

/** For outside of React. Components have `useChannelName`. */
export const getChannelName = (channel: Channel) => {
  const ids = channel.recipient_ids ?? [];
  const { users: known } = users.getState();

  return nameChannel(channel, {
    users: ids.map((id) => known[id]),
    nickname: relationships.getState().relationships[ids[0] ?? '']?.nickname,
  });
};

export const getFormattedChannelName = (channel: Channel) => formatNameOf(channel, getChannelName(channel));
