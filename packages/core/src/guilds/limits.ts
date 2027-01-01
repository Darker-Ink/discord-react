import { ChannelType } from 'discord-api-types/v10';

import { BOOST_LEVEL_LIMITS, ClientGuildFeature, GuildFeature, type BoostLevelLimits } from '@core/constants';
import type { Channel, Guild } from '@core/types';
import { hasGuildFeature } from './features';

const NO_LEVEL = BOOST_LEVEL_LIMITS[0];

/** What sets apart a stage from other voice channels. */
const STAGE_BITRATE = 64_000;

/** With the features that only some servers get. */
const PARTNER_EMOJIS = 200;
const PARTNER_SOUNDS = 200;

export const getBoostLevelLimits = (premiumTier: number): BoostLevelLimits =>
  BOOST_LEVEL_LIMITS[premiumTier] ?? NO_LEVEL;

type LimitedGuild = Pick<Guild, 'premium_tier' | 'features' | 'premium_features'>;

/** Servers can buy slots one by one now. Where they can't yet, they come with the level. */
const getSlots = (guild: LimitedGuild, kind: 'emojis' | 'stickers' | 'sounds', additional: number | undefined) => {
  return additional === undefined ? getBoostLevelLimits(guild.premium_tier)[kind] : NO_LEVEL[kind] + additional;
};

/** How many emojis a server can have. There are as many again for animated ones. */
export const getEmojiSlots = (guild: LimitedGuild) => {
  const slots = getSlots(guild, 'emojis', guild.premium_features?.additional_emoji_slots);

  return hasGuildFeature(guild, ClientGuildFeature.MoreEmoji) ? Math.max(slots, PARTNER_EMOJIS) : slots;
};

export const getStickerSlots = (guild: LimitedGuild) => {
  const slots = getSlots(guild, 'stickers', guild.premium_features?.additional_sticker_slots);

  return hasGuildFeature(guild, GuildFeature.MoreStickers) ? BOOST_LEVEL_LIMITS[3].stickers : slots;
};

export const getSoundSlots = (guild: LimitedGuild) => {
  const slots = getSlots(guild, 'sounds', guild.premium_features?.additional_sound_slots);

  return hasGuildFeature(guild, GuildFeature.MoreSoundboard) ? Math.max(slots, PARTNER_SOUNDS) : slots;
};

/** The highest bitrate that a voice channel can have, in bits per second. */
export const getBitrateLimit = (guild: LimitedGuild | undefined, { type }: Pick<Channel, 'type'>) => {
  if (type === ChannelType.GuildStageVoice) {
    return STAGE_BITRATE;
  }

  if (!guild) {
    return NO_LEVEL.bitrate;
  }

  return hasGuildFeature(guild, GuildFeature.VIPRegions)
    ? BOOST_LEVEL_LIMITS[3].bitrate
    : getBoostLevelLimits(guild.premium_tier).bitrate;
};
