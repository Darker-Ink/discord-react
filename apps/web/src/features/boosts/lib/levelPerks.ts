import { BOOST_LEVEL_LIMITS, type LevelPowerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  GifIcon,
  HeadphonesIcon,
  ImagesIcon,
  ReactionIcon,
  ScreenArrowIcon,
  ShieldUserIcon,
  SoundboardIcon,
  StarIcon,
  StickerIcon,
  UploadIcon,
  type IconProps,
} from 'discord-mana';
import type { ComponentType } from 'react';

export interface LevelPerk {
  Icon: ComponentType<IconProps<'color'>>;
  text: string;
}

const uploads = (size: string) => {
  return intl.formatToPlainString(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_LARGER_FILE_UPLOADS, {
    uploadSizeLimit: size,
  });
};

/** The most important perks of each level, for its card. */
const getMainPerks = (): LevelPerk[][] => [
  [
    {
      Icon: ReactionIcon,

      text: intl.formatToPlainString(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_CUSTOM_EMOJI, {
        numEmojiSlots: BOOST_LEVEL_LIMITS[1].emojis,
      }),
    },
    {
      Icon: SoundboardIcon,

      text: intl.formatToPlainString(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_CUSTOM_SOUNDS, {
        numSoundboardSlots: BOOST_LEVEL_LIMITS[1].sounds,
      }),
    },
    { Icon: GifIcon, text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_ANIMATED_GUILD_ICON) },
    { Icon: HeadphonesIcon, text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_AUDIO_QUALITY) },
  ],
  [
    { Icon: ScreenArrowIcon, text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_STREAM_QUALITY) },
    { Icon: UploadIcon, text: uploads(intl.string(t.FILE_UPLOAD_LIMIT_BOOSTED_GUILD_TIER_2)) },
    { Icon: ShieldUserIcon, text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_ROLE_ICONS) },
    { Icon: ImagesIcon, text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_GUILD_BANNER) },
  ],
  [
    { Icon: StarIcon, text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_VANITY_URL) },
    { Icon: UploadIcon, text: uploads(intl.string(t.FILE_UPLOAD_LIMIT_BOOSTED_GUILD_TIER_3)) },
    { Icon: HeadphonesIcon, text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_HIGHEST_AUDIO_QUALITY) },
    { Icon: GifIcon, text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_ANIMATED_GUILD_BANNER) },
  ],
];

/** `level` starts at 0 here. */
export const getLevelCardPerks = (level: number) => getMainPerks()[level] ?? [];

const audio = (level: number): LevelPerk => ({
  Icon: HeadphonesIcon,

  text: intl.formatToPlainString(t.GUILD_SETTINGS_GUILD_PREMIUM_PERK_TITLE_TIER_ANY_AUDIO_QUALITY, {
    bitrate: BOOST_LEVEL_LIMITS[level].bitrate / 1000,
  }),
});

const getFeaturePerks = (): Record<string, LevelPerk> => ({
  VIDEO_QUALITY_1080_60FPS: {
    Icon: ScreenArrowIcon,
    text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_STREAM_QUALITY),
  },

  AUDIO_BITRATE_128_KBPS: audio(1),

  INVITE_SPLASH: {
    Icon: ImagesIcon,
    text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_INVITE_SPLASH),
  },

  ANIMATED_ICON: {
    Icon: GifIcon,
    text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_ANIMATED_GUILD_ICON),
  },

  AUDIO_BITRATE_256_KBPS: audio(2),

  ROLE_ICONS: {
    Icon: ShieldUserIcon,
    text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_ROLE_ICONS),
  },

  MAX_FILE_SIZE_50_MB: { Icon: UploadIcon, text: uploads(intl.string(t.FILE_UPLOAD_LIMIT_BOOSTED_GUILD_TIER_2)) },

  BANNER: {
    Icon: ImagesIcon,
    text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_GUILD_BANNER),
  },

  ANIMATED_BANNER: {
    Icon: GifIcon,
    text: intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_GUILD_BANNER_ANIMATED),
  },

  AUDIO_BITRATE_384_KBPS: audio(3),
  VANITY_URL: { Icon: StarIcon, text: intl.string(t.VANITY_URL) },
  MAX_FILE_SIZE_100_MB: { Icon: UploadIcon, text: uploads(intl.string(t.FILE_UPLOAD_LIMIT_BOOSTED_GUILD_TIER_3)) },
});

/** Everything that a level adds, as Discord sent it. */
export const getLevelPerks = ({ features, slots }: LevelPowerup): LevelPerk[] => {
  const perks = getFeaturePerks();

  return [
    {
      Icon: ReactionIcon,

      text: intl.formatToPlainString(t.SKILL_TREES_LEVEL_PERK_EMOJI, {
        totalEmojis: slots.emojis,
        additionalEmojis: features.additional_emoji_slots,
      }),
    },
    {
      Icon: StickerIcon,

      text: intl.formatToPlainString(t.SKILL_TREES_LEVEL_PERK_STICKER, {
        totalStickers: slots.stickers,
        additionalStickers: features.additional_sticker_slots,
      }),
    },
    {
      Icon: SoundboardIcon,

      text: intl.formatToPlainString(t.SKILL_TREES_LEVEL_PERK_SOUNDBOARD, {
        totalSoundboards: slots.sounds,
        additionalSoundboards: features.additional_sound_slots,
      }),
    },
    ...features.features.flatMap((feature) => perks[feature] ?? []),
  ];
};
