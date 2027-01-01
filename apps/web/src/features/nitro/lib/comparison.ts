import { NitroType } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { getUploadSize } from './uploadSize';

/** Whether it's included, or how much of it. */
type Value = boolean | string;

export interface ComparisonRow {
  label: string;
  basic: Value;
  nitro: Value;
}

const row = (label: PlainMessage, basic: Value = false, nitro: Value = true): ComparisonRow => {
  return { label: intl.string(label), basic, nitro };
};

const BOOSTS = 2;
const BOOST_DISCOUNT = 0.3;
const MESSAGE_LENGTH = 4000;

const formatPercent = (share: number) => share.toLocaleString(intl.currentLocale, { style: 'percent' });

/** What's in each kind of Nitro. */
export const getComparisonRows = (): ComparisonRow[] => [
  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_EMOJI, true),
  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_STICKER, true),
  row(t.PREMIUM_MARKETING_FEATURE_CUSTOM_APP_ICONS_TITLE, true),
  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_SUPER_REACTIONS, true),

  row(
    t.PREMIUM_TRIAL_ACTION_SHEET_T4A_FILE_UPLOADS,
    getUploadSize(NitroType.Basic, { hasSpace: true }),
    getUploadSize(NitroType.Nitro, { hasSpace: true }),
  ),

  row(
    t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_STREAMING,
    false,
    intl.string(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_STREAMING_DETAILS),
  ),

  {
    label: intl.formatToPlainString(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_BOOSTS, {
      numBoosts: BOOSTS,
      percentageOff: formatPercent(BOOST_DISCOUNT),
    }),

    basic: false,
    nitro: true,
  },

  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_PROFILE_THEMES),
  row(t.DISPLAY_NAME_STYLES_SECTION_TITLE),
  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_SERVER_PROFILE),
  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_SHOP_DISCOUNTS_GENERIC),
  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_CLIENT_THEME),
  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_BADGE, true),
  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_VIDEO_BACKGROUND, true),
  row(t.SOUNDBOARD_MARKETING_CUSTOM_SOUNDS_ANYWHERE),
  row(t.SOUNDBOARD_MARKETING_CUSTOM_ENTRY_SOUNDS_V2),
  row(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_SERVER_LIMIT),

  {
    label: intl.formatToPlainString(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_MESSAGE_LENGTH, {
      maxChars: MESSAGE_LENGTH,
    }),

    basic: false,
    nitro: true,
  },

  row(t.REFERRAL_PROGRAM_PLAN_COMPARISON_ROW),
  row(t.PERMADECOS_PERKS_GRID_PERK_DESCRIPTION),
];
