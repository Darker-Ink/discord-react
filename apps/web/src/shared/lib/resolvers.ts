import { canViewChannel, getOwnPresence, isThread, type Channel } from '@discord-react/core';
import type { APIResolvedChannel, MessageResolvers } from 'discord-mana';
import { client } from './client';

const { channels, currentUser, guilds, members, presences, users, userSettings } = client.stores;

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

/** Looks up what mentions in markdown point to. It reads the stores when it's called, so it doesn't follow them. */
export const createResolvers = (guildId: string | null): MessageResolvers => ({
  resolveUser: (id) => users.getState().users[id],
  resolveMember: (id) => members.getState().members[guildId ?? '']?.[id],
  resolveRole: (id) => guilds.getState().guilds[guildId ?? '']?.roles[id],
  resolveGuild: (id) => guilds.getState().guilds[id],

  resolveChannel: (id) => {
    const channel = getChannel(id);

    return channel && toResolvedChannel(channel);
  },

  getUserStatus: (id) => {
    return id === currentUser.getState().user?.id
      ? getOwnPresence(userSettings.getState().settings).status
      : presences.getState().presences[id]?.status;
  },
});
