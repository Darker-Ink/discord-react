import { canViewChannel, type Channel, type Guild, type Role, type User } from '@discord/core';
import { client } from './client';
import { getMatchScore, isGoodMatch } from './matchScore';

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
  const ages = new Map(messages.map(({ author }, index) => [author.id, messages.length - index]));

  // Nobody is looking for themselves.
  ages.delete(client.stores.currentUser.getState().user?.id ?? '');

  return ages;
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

/** People who can read the channel. Without a query that's the last ones to write, if there are any. */
export const searchUsers = (query: string, { channel, source, guild }: MentionScope) => {
  const users = getMentionableUsers(channel);

  if (query === '') {
    const ages = getMessageAges(channel.id);
    const recent = users.filter(({ id }) => ages.has(id));

    if (recent.length > 0) {
      return recent.sort((a, b) => ages.get(a.id)! - ages.get(b.id)!);
    }
  }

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

export const searchRoles = (query: string, roles: Role[]) => {
  const scores = new Map(roles.map((role) => [role, getMatchScore(role.name, query)]));

  return roles
    .filter((role) => scores.get(role)! > 0)
    .sort((a, b) => scores.get(b)! - scores.get(a)! || a.name.localeCompare(b.name));
};
