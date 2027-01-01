import { NitroType } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  BoostGemIcon,
  NitroWheelIcon,
  ReactionIcon,
  ScreenArrowIcon,
  SuperReactionIcon,
  UploadIcon,
  UserSquareIcon,
  type IconProps,
} from 'discord-mana';
import type { ComponentType } from 'react';
import { getUploadSize } from './uploadSize';

export interface Perk {
  icon: ComponentType<IconProps>;
  getText: () => string;
}

const perk = (icon: Perk['icon'], text: PlainMessage): Perk => ({ icon, getText: () => intl.string(text) });

const uploads = (type: number): Perk => ({
  icon: UploadIcon,

  getText: () => {
    return intl.formatToPlainString(t.PREMIUM_TIER_UPLOAD_ITEM, { maxUploadPremium: getUploadSize(type) });
  },
});

const emoji = perk(ReactionIcon, t.PREMIUM_TIER_CUSTOM_EMOJI_ITEM);
const superReactions = perk(SuperReactionIcon, t.PREMIUM_MARKETING_SUPER_REACTIONS_PERK_TITLE_UNLIMITED);

/** What the cards list for each kind of Nitro. */
export const PERKS = {
  basic: [uploads(NitroType.Basic), emoji, superReactions, perk(NitroWheelIcon, t.PREMIUM_TIER_NITRO_BADGE_ITEM)],

  nitro: [
    uploads(NitroType.Nitro),
    emoji,
    superReactions,
    perk(ScreenArrowIcon, t.PREMIUM_TIER_HD_STREAMING_ITEM),
    perk(BoostGemIcon, t.PREMIUM_TIER_SERVER_BOOST_ITEM),
    perk(UserSquareIcon, t.PREMIUM_TIER_CUSTOM_PROFILE_ITEM),
  ],
} satisfies Record<string, Perk[]>;
