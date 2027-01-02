import { canViewChannel, getPresence, isThread, type Channel } from '@discord/core';
import type { APIResolvedChannel, MessageResolvers } from 'discord-mana';
import { basicGuilds } from './basicGuilds';
import { client } from './client';
import { lookUp } from './missingNames';
import { filterUsers, getMentionableUsers, searchChannels, searchRoles } from './searchMentions';

const { channels, currentUser, guilds, members, ownPresence, presences, users } = client.stores;

const getChannel = (id: string | null | undefined): Channel | undefined => channels.getState().channels[id ?? ''];

const canView = (channel: Channel) => {
  const guild = guilds.getState().guilds[channel.guild_id ?? ''];
  const source = isThread(channel) ? getChannel(channel.parent_id) : channel;
  const userId = currentUser.getState().user?.id ?? '';

  return !guild || !source || canViewChannel(guild, source, members.getState().members[guild.id]?.[userId], userId);
};

const toResolvedChannel = (channel: Channel): APIResolvedChannel => ({
  ...channel,
  can_view: canView(channel),
  recipients: channel.recipient_ids?.flatMap((id) => users.getState().users[id] ?? []),
});

/** What the menus of apps offer. They can pick from the whole server, whatever the channel or the role allows. */
const createSearch = (guildId: string): Pick<MessageResolvers, 'searchUsers' | 'searchRoles' | 'searchChannels'> => ({
  searchUsers: (query) => {
    const users = getMentionableUsers({ guild_id: guildId });

    if (query === '') {
      return users;
    }

    client.members.find([guildId], query);

    return filterUsers(query, users, guildId);
  },

  searchRoles: (query) => {
    const roles = Object.values(guilds.getState().guilds[guildId]?.roles ?? {});

    return searchRoles(
      query,
      roles.filter(({ id }) => id !== guildId),
    );
  },

  searchChannels: (query, types = []) => {
    const found = Object.values(channels.getState().channels).filter((channel) => {
      return channel.guild_id === guildId && (types.length === 0 || types.includes(channel.type)) && canView(channel);
    });

    return searchChannels(query, found).map(toResolvedChannel);
  },
});

/** Looks up what mentions in markdown point to. It reads the stores when it's called, so it doesn't follow them. */
export const createResolvers = (guildId: string | null): MessageResolvers => ({
  ...(guildId && createSearch(guildId)),

  resolveUser: (id) => lookUp('users', id),
  resolveMember: (id) => lookUp('members', id, guildId),
  resolveRole: (id) => guilds.getState().guilds[guildId ?? '']?.roles[id],
  resolveGuild: (id) => guilds.getState().guilds[id] ?? basicGuilds.getState()[id] ?? undefined,

  resolveChannel: (id) => {
    const channel = lookUp('channels', id);

    return channel && toResolvedChannel(channel);
  },

  getUserStatus: (id) => {
    return id === currentUser.getState().user?.id
      ? ownPresence.getState().status
      : getPresence(presences.getState(), id, guildId)?.status;
  },
});
