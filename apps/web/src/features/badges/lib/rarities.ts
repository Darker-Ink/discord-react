import { BadgeRarity } from '@discord/core';
import { t } from '@discord/i18n';
import {
  ExperimentalCommonIcon,
  ExperimentalEpicIcon,
  ExperimentalMythicIcon,
  ExperimentalRareIcon,
  type BadgeVariant,
} from 'discord-mana';

interface Rarity {
  label: typeof t.BADGE_DIRECTORY_RARITY_COMMON;
  variant: BadgeVariant;
  icon: typeof ExperimentalCommonIcon;
}

export const RARITIES: Record<BadgeRarity, Rarity> = {
  [BadgeRarity.Common]: {
    label: t.BADGE_DIRECTORY_RARITY_COMMON,
    variant: 'rarity-common',
    icon: ExperimentalCommonIcon,
  },
  [BadgeRarity.Rare]: { label: t.BADGE_DIRECTORY_RARITY_RARE, variant: 'rarity-rare', icon: ExperimentalRareIcon },
  [BadgeRarity.Epic]: { label: t.BADGE_DIRECTORY_RARITY_EPIC, variant: 'rarity-epic', icon: ExperimentalEpicIcon },
  [BadgeRarity.Mythic]: {
    label: t.BADGE_DIRECTORY_RARITY_MYTHIC,
    variant: 'rarity-mythic',
    icon: ExperimentalMythicIcon,
  },
};
