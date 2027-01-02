import { compareSnowflakes } from '@discord/core';
import { guildModals } from '@/features/guilds';
import { client } from '@/shared/lib/client';

/** From a place without the message about the raid, so it's for the newest one. */
export const openResolveRaid = (guildId: string) => {
  const { channels } = client.stores.channels.getState();

  const messageIds = Object.entries(client.stores.raidAlerts.getState().messageIds)
    .filter(([channelId]) => channels[channelId]?.guild_id === guildId)
    .map(([, messageId]) => messageId);

  void guildModals.resolveRaid.open({ guildId, messageId: messageIds.sort(compareSnowflakes).at(-1) ?? null });
};
