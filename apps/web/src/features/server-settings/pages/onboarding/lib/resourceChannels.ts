import type { Channel, Guild } from '@discord/core';
import { ChannelType, PermissionFlagsBits } from 'discord-api-types/v10';
import { canEveryone } from './channelCoverage';

/** Everyone can read it, but not write in it. */
export const canHaveResource = (guild: Guild, channel: Channel) => {
  return (
    channel.type === ChannelType.GuildText &&
    canEveryone(guild, channel, PermissionFlagsBits.ViewChannel) &&
    !canEveryone(guild, channel, PermissionFlagsBits.SendMessages)
  );
};
