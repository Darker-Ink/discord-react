import { canViewChannel, type Channel, type Guild, type User } from '@discord-react/core';
import { client } from '@/shared/lib/client';

const getMembers = (guildId: string | undefined) => client.stores.members.getState().members[guildId ?? ''];

/** Everyone the client knows in the server or the DM. */
export const getMentionableUsers = ({ guild_id: guildId, recipient_ids: recipientIds = [] }: Channel): User[] => {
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

const startsWith = (query: string, names: (string | null | undefined)[]) => {
  return names.some((name) => name?.toLowerCase().startsWith(query));
};

interface MentionScope {
  channel: Channel;

  /** The channel with the permissions. For threads that's the one they're in. */
  source: Channel;

  guild: Guild | undefined;
}

/** People who can read the channel and have a name that starts with the query. The last ones to write come first. */
export const searchUsers = (query: string, { channel, source, guild }: MentionScope) => {
  const members = getMembers(guild?.id);
  const ages = getMessageAges(channel.id);
  const getAge = ({ id }: User) => ages.get(id) ?? Number.MAX_SAFE_INTEGER;

  return getMentionableUsers(channel)
    .filter(({ id, username, global_name: name }) => startsWith(query, [username, name, members?.[id]?.nick]))
    .filter(({ id }) => !guild || canViewChannel(guild, source, members?.[id], id))
    .sort((a, b) => getAge(a) - getAge(b) || a.username.localeCompare(b.username));
};
