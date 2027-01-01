import type { Channel, Guild } from '@discord/core';
import { channelModals } from '@/features/channels';
import { getGuildChannels } from '@/shared/lib/guildData';
import { isPublic } from './channelCoverage';
import { toggleDefaultChannel } from './channelsDraft';

/** Private ones have to be opened to everyone first. */
export const openUnlock = (guildId: string, channelId: string) => {
  void channelModals.defaultChannels.open({ channels: getGuildChannels(guildId), channelId });
};

export const clickDefaultChannel = (guild: Guild, channel: Channel) => {
  if (isPublic(guild, channel)) {
    toggleDefaultChannel(guild.id, channel.id);
  } else {
    openUnlock(guild.id, channel.id);
  }
};
