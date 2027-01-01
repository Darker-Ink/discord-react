import { NitroType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getUploadSize } from './uploadSize';

const pictures = import.meta.glob<string>('@/features/nitro/assets/perks/*.{svg,webp}', {
  eager: true,
  import: 'default',
});

const byName = Object.fromEntries(
  Object.entries(pictures).map(([path, url]) => [path.split('/').at(-1)!.split('.')[0]!, url]),
);

/** Some look different in the light theme. */
export const getPerkPicture = (name: string, isLight: boolean) => (isLight && byName[`${name}-light`]) || byName[name];

export interface PerkCardContent {
  /** The name of its picture. */
  name: string;

  title: string;
  text: string;
}

/** The perks that the page shows with a picture. */
export const getPerkCards = (): PerkCardContent[] => {
  const uploadSize = { premiumMaxSize: getUploadSize(NitroType.Nitro) };

  return [
    {
      name: 'emoji',
      title: intl.string(t.PREMIUM_MARKETING_FEATURE_EMOJI_TITLE),
      text: intl.string(t.PREMIUM_MARKETING_EMOJI_PERK_TITLE),
    },
    {
      name: 'streaming',
      title: intl.string(t.PREMIUM_MARKETING_FEATURE_PREMIUM_GO_LIVE_TITLE),
      text: intl.string(t.PREMIUM_MARKETING_STREAMING_SMALL_PERK_DESCRIPTION),
    },
    {
      name: 'uploads',
      title: intl.formatToPlainString(t.PREMIUM_MARKETING_UPLOADS_SMALL_PERK_TITLE, uploadSize),
      text: intl.formatToPlainString(t.PREMIUM_MARKETING_UPLOADS_SMALL_PERK_DESCRIPTION, uploadSize),
    },
    {
      name: 'app-icons',
      title: intl.string(t.PREMIUM_MARKETING_FEATURE_CUSTOM_APP_ICONS_TITLE),
      text: intl.string(t.PREMIUM_MARKETING_FEATURE_CUSTOM_APP_ICONS_DESCRIPTION),
    },
    {
      name: 'soundboard',
      title: intl.string(t.SOUND_BOARD_MARKETING_USE_CUSTOM_SOUNDS),
      text: intl.string(t.SOUNDBOARD_MARKETING_REACT_WITH_SOUNDBOARD),
    },
    {
      name: 'video-background',
      title: intl.string(t.PREMIUM_MARKETING_VIDEO_BACKGROUND_PERK_TITLE),
      text: intl.string(t.PREMIUM_MARKETING_VIDEO_BACKGROUND_PERK_DESCRIPTION),
    },
    {
      name: 'super-reactions',
      title: intl.string(t.PREMIUM_MARKETING_SUPER_REACTIONS_PERK_TITLE_V2),
      text: intl.string(t.PREMIUM_MARKETING_SUPER_REACTIONS_PERK_DESCRIPTION_V2),
    },
    {
      name: 'stickers',
      title: intl.string(t.PREMIUM_MARKETING_STICKER_PERK_TITLE),
      text: intl.string(t.PREMIUM_MARKETING_STICKER_PERK_DESCRIPTION),
    },
    {
      name: 'badge',
      title: intl.string(t.PREMIUM_MARKETING_PERK_GRID_ITEM_HEADING_PREMIUM_SUBSCRIPTION_BADGE),
      text: intl.string(t.PREMIUM_MARKETING_FEATURE_PREMIUM_BADGE_DESCRIPTION_VARIANT_1),
    },
  ];
};
