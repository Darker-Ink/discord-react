import { getChannelPermissions, isThread } from '@discord-react/core';
import { client } from './client';

const EVERYTHING = ~0n;

/** What the user can do in a channel right now, for outside of React. `usePermissions` follows the changes. */
export const getPermissions = (channelId: string) => {
  const { channels, currentUser, guilds, members } = client.stores;
  const all = channels.getState().channels;
  const channel = all[channelId];
  const source = channel && isThread(channel) ? all[channel.parent_id ?? ''] : channel;
  const guild = guilds.getState().guilds[channel?.guild_id ?? ''];
  const userId = currentUser.getState().user?.id ?? '';
  const member = members.getState().members[guild?.id ?? '']?.[userId];
  const permissions = guild && source ? getChannelPermissions(guild, source, member, userId) : EVERYTHING;

  return { can: (permission: bigint) => (permissions & permission) === permission };
};
