import type { Channel, Guild, Member, User } from '@discord-react/core';
import { useClientStore } from './useClientStore';

type Id = string | null | undefined;

export const useCurrentUser = (): User | null => useClientStore('currentUser', ({ user }) => user);

export const useUser = (userId: Id): User | undefined => useClientStore('users', ({ users }) => users[userId ?? '']);

export const useGuild = (guildId: Id): Guild | undefined => {
  return useClientStore('guilds', ({ guilds }) => guilds[guildId ?? '']);
};

export const useChannel = (channelId: Id): Channel | undefined => {
  return useClientStore('channels', ({ channels }) => channels[channelId ?? '']);
};

export const useMember = (guildId: Id, userId: Id): Member | undefined => {
  return useClientStore('members', ({ members }) => members[guildId ?? '']?.[userId ?? '']);
};

export const useGuildSettings = (guildId: Id) => {
  return useClientStore('guildSettings', ({ settings }) => settings[guildId ?? '']);
};
