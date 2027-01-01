import {
  canViewChannel,
  ChannelType,
  isThread,
  rankUses,
  type Channel,
  type Guild,
  type Role,
  type User,
} from '@discord/core';
import { client } from './client';
import { getMatchScore, isGoodMatch, MATCH_SCORES } from './matchScore';

const getMembers = (guildId: string | undefined) => client.stores.members.getState().members[guildId ?? ''];

/** Everyone the client knows in the server or the DM. */
export const getMentionableUsers = ({
  guild_id: guildId,
  recipient_ids: recipientIds = [],
}: Pick<Channel, 'guild_id' | 'recipient_ids'>): User[] => {
  const { users } = client.stores.users.getState();
  const ownId = client.stores.currentUser.getState().user?.id ?? '';
  const ids = guildId ? Object.keys(getMembers(guildId) ?? {}) : [...recipientIds, ownId];

  return ids.flatMap((id) => users[id] ?? []);
};

/** User id to how many messages ago they wrote something. */
const getMessageAges = (channelId: string) => {
  const messages = client.stores.messages.getState().histories[channelId]?.messages ?? [];

  return new Map(messages.map(({ author }, index) => [author.id, messages.length - index]));
};

const getNames = ({ id, username, global_name: name }: User, guildId: string | undefined) => {
  return [getMembers(guildId)?.[id]?.nick, name, username].filter((value) => typeof value === 'string');
};

interface MentionScope {
  channel: Channel;

  /** The channel with the permissions. For threads that's the one they're in. */
  source: Channel;

  guild: Guild | undefined;
}

/** The ones that fit best first. */
export const filterUsers = (query: string, users: User[], guildId: string | undefined) => {
  const getScore = (user: User) => {
    return Math.max(...getNames(user, guildId).map((name) => getMatchScore(name, query)));
  };

  return users
    .map((user) => ({ user, score: getScore(user), name: user.global_name ?? user.username }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => Number(isGoodMatch(b.score)) - Number(isGoodMatch(a.score)) || a.name.localeCompare(b.name))
    .map(({ user }) => user);
};

/** Who wrote in the channel, the last one first. */
const getRecentUsers = (channel: Channel) => {
  const ages = getMessageAges(channel.id);

  return getMentionableUsers(channel)
    .filter(({ id }) => ages.has(id))
    .sort((a, b) => ages.get(a.id)! - ages.get(b.id)!);
};

/** Everybody in the server, also who can't read the channel. Without a query that's the last ones to write. */
export const searchAllUsers = (query: string, channel: Channel) => {
  const recent = query === '' ? getRecentUsers(channel) : [];

  return recent.length > 0 ? recent : filterUsers(query, getMentionableUsers(channel), channel.guild_id);
};

/** People who can read the channel. Without a query that's the last ones to write, if there are any. */
export const searchUsers = (query: string, { channel, source, guild }: MentionScope) => {
  const recent = query === '' ? getRecentUsers(channel) : [];

  if (recent.length > 0) {
    return recent;
  }

  const users = getMentionableUsers(channel);

  const readers = users.filter(({ id }) => {
    return !guild || canViewChannel(guild, source, getMembers(guild.id)?.[id], id);
  });

  return filterUsers(query, readers, guild?.id);
};

/** The ones that fit best first. */
export const searchChannels = (query: string, channels: Channel[]) => {
  const scores = new Map(channels.map((channel) => [channel, getMatchScore(channel.name ?? '', query)]));

  return channels
    .filter((channel) => scores.get(channel)! > 0)
    .sort((a, b) => scores.get(b)! - scores.get(a)! || (a.position ?? 0) - (b.position ?? 0));
};

const getChannel = (id: string | null | undefined) => client.stores.channels.getState().channels[id ?? ''];

/** Where a channel is in the channel list, with the category before what's in it. */
const getListPosition = ({ type, position = 0, parent_id: parentId }: Channel) => {
  if (type === ChannelType.GuildCategory) {
    return (position + 1) * 1000;
  }

  const isVoice = type === ChannelType.GuildVoice || type === ChannelType.GuildStageVoice;

  return parentId ? ((getChannel(parentId)?.position ?? 0) + 1) * 1000 + position + (isVoice ? 500 : 0) : position;
};

/** What a command's option can be: channels and categories, and threads that the user joined. */
export const searchOptionChannels = (query: string, channel: Channel, types: number[] = []) => {
  const isWanted = ({ type }: Channel) => types.length === 0 || types.includes(type);

  if (!channel.guild_id) {
    return isWanted(channel) ? [channel] : [];
  }

  const uses = new Map(
    rankUses(client.stores.userSettings.getState().frecency, 'place').map(({ key, score }) => [key, score]),
  );

  const getScore = ({ id, name }: Channel) => {
    const score = getMatchScore(name ?? '', query);

    // The ones that the user opens often come first among those that fit alike.
    return (
      score &&
      Math.min(score + 3 * Math.min(uses.get(id) ?? 0, 1), isGoodMatch(score) ? MATCH_SCORES.same : MATCH_SCORES.start)
    );
  };

  return Object.values(client.stores.channels.getState().byGuild[channel.guild_id] ?? {})
    .filter((other) => isWanted(other) && (isThread(other) ? !!other.member : client.permissions.canView(other)))
    .map((other) => ({ channel: other, score: getScore(other), position: getListPosition(other) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.position - b.position)
    .map((found) => found.channel);
};

export const searchRoles = (query: string, roles: Role[]) => {
  const scores = new Map(roles.map((role) => [role, getMatchScore(role.name, query)]));

  return roles
    .filter((role) => scores.get(role)! > 0)
    .sort((a, b) => scores.get(b)! - scores.get(a)! || a.name.localeCompare(b.name));
};
