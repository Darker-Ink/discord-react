import { getDisplayName, type Channel, type User } from '@discord-react/core';
import { client } from '@/shared/lib/client';

const { members, relationships } = client.stores;

/** What someone is called in a channel: by their nickname in the server, or the one that the user gave a friend. */
export const getName = (user: User, { guild_id: guildId }: Pick<Channel, 'guild_id'> = {}) => {
  const nick = guildId
    ? members.getState().members[guildId]?.[user.id]?.nick
    : relationships.getState().relationships[user.id]?.nickname;

  return getDisplayName(user, { nick: nick ?? null });
};
