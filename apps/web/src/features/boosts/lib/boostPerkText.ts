import { getBoostLevelLimits } from '@discord/core';
import { intl, t } from '@discord/i18n';

const MEGABYTES = [10, 10, 50, 100];

const getPerks = (level: number) => {
  const { emojis, stickers, sounds, bitrate, stageVideoUsers } = getBoostLevelLimits(level);

  return [
    intl.formatToPlainString(t.GUILD_BOOSTING_USER_SETTINGS_PERK_EMOJI_SLOTS, { numEmojiSlots: emojis }),
    intl.formatToPlainString(t.GUILD_BOOSTING_USER_SETTINGS_PERK_STICKER_SLOTS, { numStickerSlots: stickers }),
    intl.formatToPlainString(t.GUILD_BOOSTING_USER_SETTINGS_PERK_SOUNDBOARD_SLOTS, { numSoundboardSlots: sounds }),

    intl.formatToPlainString(t.GUILD_BOOSTING_USER_SETTINGS_PERK_STREAM_QUALITY, {
      resolution: level === 1 ? '720p' : '1080p',
      framerate: 60,
    }),

    intl.formatToPlainString(t.GUILD_BOOSTING_USER_SETTINGS_PERK_AUDIO_QUALITY, { bitrate: bitrate / 1000 }),

    intl.formatToPlainString(t.GUILD_BOOSTING_USER_SETTINGS_PERK_UPLOAD_SIZE_LIMIT, { filesize: MEGABYTES[level] }),

    intl.formatToPlainString(t.GUILD_BOOSTING_USER_SETTINGS_PERK_VIDEO_STAGE_SEATS, {
      numVideoStageSeats: stageVideoUsers,
    }),

    intl.string(t.GUILD_BOOSTING_USER_SETTINGS_PERK_ANIMATED_GUILD_ICON),
    intl.string(t.GUILD_BOOSTING_USER_SETTINGS_PERK_GUILD_INVITE_BACKGROUND),

    ...(level >= 2
      ? [
          intl.string(t.GUILD_BOOSTING_USER_SETTINGS_PERK_GUILD_BANNER),
          intl.string(t.GUILD_BOOSTING_USER_SETTINGS_PERK_CUSTOM_ROLE_ICONS),
        ]
      : []),

    ...(level >= 3 ? [intl.string(t.GUILD_BOOSTING_USER_SETTINGS_PERK_VANITY_URL)] : []),
  ];
};

/** A number that's always the same for a boost, so that it keeps its perk. */
const getHash = (text: string) => {
  return Math.abs([...text].reduce((hash, character) => (31 * hash + character.charCodeAt(0)) | 0, 0));
};

/** Something that a boost helped a server of this level to get. Null without a level. */
export const getBoostPerkText = (slotId: string, level: number) => {
  if (level === 0) {
    return null;
  }

  const perks = getPerks(level);

  return intl.formatToPlainString(t.GUILD_BOOSTING_USER_SETTINGS_PERK_TEMPLATE, {
    perk: perks[getHash(slotId) % perks.length],
  });
};
