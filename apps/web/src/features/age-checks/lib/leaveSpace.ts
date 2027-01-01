import { isTextBased, isVocal, sortChannels } from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { client } from '@/shared/lib/client';
import { getRecentChannels } from '@/shared/lib/recentChannels';
import { getChannelPath } from '@/shared/lib/routes';
import { findSpaceGate } from '@/shared/lib/spaceGate';

/** Goes back to the last channel that isn't age-restricted, to another one of the server, or to the friends. */
export const leaveSpace = (guildId: string | null | undefined) => {
  const { channels, byGuild } = client.stores.channels.getState();
  const recent = getRecentChannels().flatMap((id) => channels[id] ?? []);

  const others = sortChannels(Object.values(byGuild[guildId ?? ''] ?? {})).filter((channel) => {
    return isTextBased(channel) && !isVocal(channel) && client.permissions.canView(channel);
  });

  const next = [...recent, ...others].find((channel) => findSpaceGate(channel) === null);

  navigate(next ? getChannelPath(next.guild_id, next.id) : getChannelPath(null));
};
