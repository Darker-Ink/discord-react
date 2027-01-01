import { getBoostLevelLimits, GuildFeature, hasGuildFeature, type Guild, type Sticker } from '@discord/core';
import { t, type PlainMessage } from '@discord/i18n';

const LEVELS = [0, 1, 2, 3] as const;
const HIGHEST_LEVEL = 3;

const NAMES: Record<number, PlainMessage> = {
  0: t.GUILD_SETTINGS_STICKERS_FREE_SLOTS_HEADER,
  1: t.PREMIUM_GUILD_TIER_1,
  2: t.PREMIUM_GUILD_TIER_2,
  3: t.PREMIUM_GUILD_TIER_3,
};

export interface StickerLevel {
  level: number;
  name: PlainMessage;

  /** How many boosts it takes. */
  boosts: number;

  /** With the ones of the levels under it. */
  totalSlots: number;

  slots: number;
  stickers: Sticker[];

  /** The server doesn't have enough boosts, so these stickers can't be used. */
  isLocked: boolean;

  /** The next sticker goes here. */
  isNext: boolean;

  /** The next sticker would go to the level after this one, and the server doesn't have that. */
  needsNextLevel: boolean;
}

/** A server's stickers in the slots of each boost level. */
export const getStickerLevels = (guild: Guild, stickers: Sticker[]): StickerLevel[] => {
  const guildLevel = hasGuildFeature(guild, GuildFeature.MoreStickers) ? HIGHEST_LEVEL : guild.premium_tier;

  return LEVELS.map((level) => {
    const { boosts, stickers: totalSlots } = getBoostLevelLimits(level);
    const slotsBefore = level === 0 ? 0 : getBoostLevelLimits(level - 1).stickers;
    const isLocked = level > guildLevel;
    const isNextLocked = level + 1 > guildLevel && level < HIGHEST_LEVEL;

    return {
      level,
      name: NAMES[level],
      boosts,
      totalSlots,
      slots: totalSlots - slotsBefore,
      stickers: stickers.slice(slotsBefore, totalSlots),
      isLocked,
      needsNextLevel:
        isNextLocked && stickers.length >= totalSlots && stickers.length < getBoostLevelLimits(level + 1).stickers,

      isNext: !isLocked && stickers.length >= slotsBefore && stickers.length < totalSlots,
    };
  });
};
