import { BOOST_LEVEL_LIMITS } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';

export const LEVELS = BOOST_LEVEL_LIMITS.map(({ boosts }, level) => ({ level, boosts })).slice(1);

const LIMITS = BOOST_LEVEL_LIMITS.slice(1);

/** `values` are for the first, second and third level. */
interface LevelRow {
  label: string;
  values: (boolean | string | number)[];
}

const UPLOAD_MEGABYTES = [10, 50, 100];
const RESOLUTIONS = ['720p', '1080p', '1080p'];
const FRAME_RATE = 60;

const row = (label: PlainMessage, values: LevelRow['values']): LevelRow => ({ label: intl.string(label), values });

const uploadSize = (size: number) => intl.formatToPlainString(t.FILE_SIZE_MB_NO_SPACE, { size });

const streamQuality = (resolution: string) => {
  return intl.formatToPlainString(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_CELL_STREAM_QUALITY, {
    resolution,
    framerate: FRAME_RATE,
  });
};

const bitrate = (value: number) => intl.formatToPlainString(t.BITRATE_KBPS_NO_SPACE, { bitrate: value / 1000 });

/** What each level gives a server. */
export const getLevelRows = (): LevelRow[] => [
  row(
    t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_EMOJI_SLOTS,
    LIMITS.map(({ emojis }) => emojis),
  ),

  row(
    t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_STICKER_SLOTS,
    LIMITS.map(({ stickers }) => stickers),
  ),

  row(
    t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_SOUNDBOARD_SLOTS,
    LIMITS.map(({ sounds }) => sounds),
  ),

  row(
    t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_STREAM_QUALITY,
    RESOLUTIONS.map(streamQuality),
  ),

  row(
    t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_VOICE_QUALITY,
    LIMITS.map((limits) => bitrate(limits.bitrate)),
  ),

  row(
    t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_UPLOAD_SIZE_LIMIT,
    UPLOAD_MEGABYTES.map(uploadSize),
  ),

  row(
    t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_VIDEO_STAGE_SEATS,
    LIMITS.map(({ stageVideoUsers }) => stageVideoUsers),
  ),

  row(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_ANIMATED_GUILD_ICON, [
    true,
    true,
    true,
  ]),

  row(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_GUILD_INVITE_BACKGROUND, [
    true,
    true,
    true,
  ]),

  row(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_GUILD_BANNER, [
    false,
    intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_CELL_GUILD_BANNER_STATIC),
    intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_CELL_GUILD_BANNER_ANIMATED),
  ]),

  row(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_CUSTOM_ROLE_ICONS, [
    false,
    true,
    true,
  ]),

  row(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_PERK_HEADING_VANITY_URL, [false, false, true]),
];
