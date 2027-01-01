import { GuildNSFWLevel } from 'discord-api-types/v10';
import { ChannelType } from '@core/constants';
import type { Channel, Guild } from '@core/types';

/** From before channels had a setting for it. */
const NSFW_NAME = /^nsfw(-|$)/;

const TYPES_WITH_NAMES = new Set([ChannelType.GuildText, ChannelType.GuildAnnouncement, ChannelType.GuildForum]);

/** Whether only adults can open the whole server. */
export const isNsfwGuild = (guild: Guild | undefined) => {
  return guild?.nsfw_level === GuildNSFWLevel.Explicit || guild?.nsfw_level === GuildNSFWLevel.AgeRestricted;
};

/** Whether only adults can open the channel. Threads are like their channel. */
export const isNsfwChannel = (channel: Channel, parent: Channel | undefined, guild: Guild | undefined) => {
  return (
    isNsfwGuild(guild) ||
    [channel, parent].some((it) => {
      return it?.nsfw === true || (it && TYPES_WITH_NAMES.has(it.type) && NSFW_NAME.test(it.name ?? ''));
    })
  );
};
