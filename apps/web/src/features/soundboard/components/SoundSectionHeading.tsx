import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ClockIcon,
  ClydeIcon,
  ExpressionGuildIcon,
  ExpressionPickerListSectionHeading,
  MagnifyingGlassIcon,
  StarIcon,
  TrophyIcon,
  type MenuIconComponent,
} from 'discord-mana';
import type { SoundSection } from '@/features/soundboard/lib/soundSections';
import styles from './SoundSectionHeading.module.css';

export const SECTION_ICONS: Record<Exclude<SoundSection['type'], 'guild'>, MenuIconComponent> = {
  favorites: StarIcon,
  frequent: ClockIcon,
  defaults: ClydeIcon,
  top: TrophyIcon,
  search: MagnifyingGlassIcon,
};

/** What the picker calls a group of sounds. */
export const getSectionName = (section: SoundSection) => {
  switch (section.type) {
    case 'guild':
      return section.guild.name;

    case 'top':
      return intl.formatToPlainString(t.SOUNDBOARD_CATEGORY_TOP_SOUNDS, { guildName: section.guild.name });

    case 'favorites':
      return intl.string(t.FAVORITES);

    case 'frequent':
      return intl.string(t.FREQUENTLY_USED);

    case 'defaults':
      return intl.string(t.SOUNDBOARD_SOUND_SECTION_DEFAULTS);

    default:
      return intl.string(t.SEARCH_RESULTS_SECTION_LABEL);
  }
};

const SmallGuildIcon = ({ guild }: { guild: Guild }) => (
  <ExpressionGuildIcon guild={{ ...guild, emojis: [] }} width={16} height={16} />
);

interface SoundSectionHeadingProps {
  section: SoundSection;
  isCollapsed: boolean;
  onToggle: () => void;
}

/** Stays at the top of the list while its sounds are there. A click hides them. */
export const SoundSectionHeading = ({ section, isCollapsed, onToggle }: SoundSectionHeadingProps) => {
  const Icon = section.type === 'guild' ? null : SECTION_ICONS[section.type];

  return (
    <ExpressionPickerListSectionHeading
      className={styles.heading}
      icon={
        section.type === 'guild' ? (
          <SmallGuildIcon guild={section.guild} />
        ) : (
          Icon && <Icon size="custom" width={16} height={16} color="currentColor" />
        )
      }
      isCollapsed={isCollapsed}
      onClick={onToggle}
    >
      {getSectionName(section)}
    </ExpressionPickerListSectionHeading>
  );
};
