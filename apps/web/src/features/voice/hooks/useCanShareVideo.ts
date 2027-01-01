import { canShareVideo, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';

/** Whether the user can turn on their camera or share their screen in a channel or call. */
export const useCanShareVideo = (channel: Channel) => {
  // What's allowed comes from these two.
  usePermissions(channel.id);
  useClientStore('guilds', ({ guilds }) => guilds[channel.guild_id ?? '']);

  return canShareVideo(client.stores, client.permissions, channel);
};
