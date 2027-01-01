import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  ClockIcon,
  ExpressionGuildIcon,
  ExpressionPickerListSectionHeading,
  NitroWheelIcon,
  StarIcon,
} from 'discord-mana';
import { getCoverSticker, type StickerSection } from '@/features/stickers/lib/stickerSections';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import styles from './StickerHeading.module.css';

const getName = (section: StickerSection) => {
  switch (section.type) {
    case 'guild':
      return section.guild.name;

    case 'pack':
      return section.pack.name;

    case 'favorites':
      return intl.string(t.CATEGORY_FAVORITE);

    case 'foundLocked':
      return intl.string(t.EMOJI_CATEGORY_PREMIUM_UPSELL);

    default:
      return intl.string(t.STICKER_CATEGORY_RECENT);
  }
};

const Picture = ({ section }: { section: StickerSection }) => {
  switch (section.type) {
    case 'guild':
      return <ExpressionGuildIcon guild={{ ...section.guild, emojis: [] }} width={16} height={16} />;

    case 'pack': {
      const cover = getCoverSticker(section.pack);

      return cover && <StickerImage isStill sticker={cover} size={12} />;
    }

    case 'favorites':
      return <StarIcon size="xs" color="currentColor" />;

    case 'foundLocked':
      return <NitroWheelIcon size="xs" color="currentColor" />;

    default:
      return <ClockIcon size="xs" color="currentColor" />;
  }
};

interface StickerHeadingProps {
  section: StickerSection;

  /** At the top of the list, over the stickers. */
  isActive: boolean;

  isCollapsed: boolean;
  onToggle: () => void;
}

/** Stays at the top of the list while its stickers are there. A click hides them. */
export const StickerHeading = ({ section, isActive, isCollapsed, onToggle }: StickerHeadingProps) => {
  const name = getName(section);

  return (
    <ExpressionPickerListSectionHeading
      className={clsx(styles.heading, section.isLocked && styles.locked, section.isLocked && isActive && styles.active)}
      aria-label={
        section.type === 'foundLocked'
          ? name
          : intl.formatToPlainString(t.STICKER_CATEGORY_A11Y_LABEL, { categoryName: name })
      }
      icon={<Picture section={section} />}
      isCollapsed={isCollapsed}
      onClick={onToggle}
    >
      {name}
    </ExpressionPickerListSectionHeading>
  );
};
