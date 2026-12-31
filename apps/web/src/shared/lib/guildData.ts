import {
  getChannelPermissions,
  getGuildPermissions,
  groupChannels,
  isThread,
  type Channel,
  type Guild,
} from '@discord-react/core';
import { client } from './client';
import type { Person } from './names';

const { channels, currentUser, guilds, members, users } = client.stores;

/** What the stores have right now, to open a modal or do something with. Components have hooks for it. */
export const getGuild = (guildId: string | null | undefined): Guild | undefined => {
  return guilds.getState().guilds[guildId ?? ''];
};

export const getChannel = (channelId: string | null | undefined): Channel | undefined => {
  return channels.getState().channels[channelId ?? ''];
};

const getOwnMember = (guildId: string) => {
  const userId = currentUser.getState().user?.id ?? '';

  return { userId, member: members.getState().members[guildId]?.[userId] };
};

/** Everything the user can do in a server, or in one of its channels. */
export const getOwnPermissions = (guild: Guild, channel?: Channel) => {
  const { userId, member } = getOwnMember(guild.id);
  const source = channel && isThread(channel) ? getChannel(channel.parent_id) : channel;

  return source ? getChannelPermissions(guild, source, member, userId) : getGuildPermissions(guild, member, userId);
};

export const canInGuild = (guild: Guild, permission: bigint, channel?: Channel) => {
  return (getOwnPermissions(guild, channel) & permission) === permission;
};

/** The user the way the API describes members with their permissions. */
export const describeOwnMember = (guild: Guild, channel?: Channel) => {
  const { userId, member } = getOwnMember(guild.id);

  return { id: userId, roles: member?.roles ?? [], permissions: String(getOwnPermissions(guild, channel)) };
};

/** All of a server's channels by category, also the ones the user can't see. Threads aren't in it. */
export const getGuildChannelGroups = (guildId: string) => {
  return groupChannels(Object.values(channels.getState().channels).filter(({ guild_id: id }) => id === guildId));
};

/** The same in one list, with the categories in it. */
export const getGuildChannels = (guildId: string) => {
  return getGuildChannelGroups(guildId).flatMap(({ category, channels: inside }) => {
    return category ? [category, ...inside] : inside;
  });
};

/** A user with their nickname in the server. */
export const getPerson = (userId: string | null | undefined, guildId?: string): Person | undefined => {
  const user = users.getState().users[userId ?? ''];
  const nick = members.getState().members[guildId ?? '']?.[userId ?? '']?.nick;

  return user && { ...user, nick };
};
