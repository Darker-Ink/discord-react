import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  CategoryPill,
  Clickable,
  ClockIcon,
  ExpressionGuildIcon,
  ExpressionPickerCategoryList,
  StarIcon,
  StickerIcon,
  Tooltip,
  type ExpressionPickerListHandle,
  type ExpressionPickerStore,
} from 'discord-mana';
import { useRef, useState, type RefObject } from 'react';
import { getCoverSticker, type StickerSection } from '@/features/stickers/lib/stickerSections';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import styles from './StickerCategories.module.css';

/** In pixels, with the space under them. */
const ROW_HEIGHT = 40;
const SEPARATOR_HEIGHT = 25;

/** With this many servers, a button goes straight to the packs. */
const MANY_GUILDS = 7;

interface CategoryProps {
  section: StickerSection;

  /** After the favorites and the frequently used ones there's more space. */
  isLastGeneric: boolean;

  isSelected: boolean;
  onSelect: () => void;
}

const getLabel = (section: StickerSection) => {
  switch (section.type) {
    case 'guild':
      return section.guild.name;

    case 'pack':
      return section.pack.name;

    case 'favorites':
      return intl.string(t.CATEGORY_FAVORITE);

    default:
      return intl.string(t.STICKER_PICKER_CATEGORIES_RECENT);
  }
};

const Picture = ({ section, isSelected }: Pick<CategoryProps, 'section' | 'isSelected'>) => {
  if (section.type === 'guild') {
    return (
      <ExpressionGuildIcon
        guild={{ ...section.guild, emojis: [] }}
        isSelected={isSelected}
        isLocked={section.isLocked}
      />
    );
  }

  if (section.type === 'pack') {
    const cover = getCoverSticker(section.pack);

    return cover && <StickerImage sticker={cover} size={32} isStill={!isSelected} />;
  }

  const Icon = section.type === 'favorites' ? StarIcon : ClockIcon;

  return <Icon className={styles.icon} size="custom" width={24} height={24} color="currentColor" />;
};

const Category = ({ section, isLastGeneric, isSelected, onSelect }: CategoryProps) => {
  const [isHovered, setHovered] = useState(false);
  const label = getLabel(section);

  const button = (
    <Clickable
      className={clsx(
        styles.category,
        section.type !== 'guild' && styles.filled,
        (section.type === 'favorites' || section.type === 'frequent') && styles.generic,
        isLastGeneric && styles.lastGeneric,
        isSelected && styles.selected,
      )}
      aria-label={label}
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <CategoryPill className={styles.pill} size="small" selected={isSelected} hovered={isHovered} />
      <Picture section={section} isSelected={isSelected} />
    </Clickable>
  );

  return section.type === 'guild' || section.type === 'pack' ? (
    <Tooltip text={label} position="right">
      {button}
    </Tooltip>
  ) : (
    button
  );
};

interface StickerCategoriesProps {
  sections: StickerSection[];
  store: ExpressionPickerStore;
  listRef: RefObject<ExpressionPickerListHandle | null>;
}

/** Jumps to a part of the picker. */
export const StickerCategories = ({ sections, store, listRef }: StickerCategoriesProps) => {
  const categoryListRef = useRef<ExpressionPickerListHandle>(null);
  const firstPack = sections.findIndex(({ type }) => type === 'pack');
  const hasShortcut = firstPack > 0 && sections.filter(({ type }) => type === 'guild').length >= MANY_GUILDS;
  const [isShortcutNeeded, setShortcutNeeded] = useState(true);

  const lastGeneric = sections.findLastIndex(({ type }) => type === 'favorites' || type === 'frequent');

  /** Between the servers and the packs. */
  const hasSeparator = (index: number) => sections[index].type === 'guild' && index + 1 === firstPack;

  const handleScroll = (scrollTop: number) => {
    const { height = 0 } = categoryListRef.current?.getListDimensions() ?? {};

    setShortcutNeeded(scrollTop + height < firstPack * ROW_HEIGHT + SEPARATOR_HEIGHT);
  };

  return (
    <ExpressionPickerCategoryList
      categoryListRef={categoryListRef}
      expressionsListRef={listRef}
      className={styles.categories}
      categories={sections}
      store={store}
      listPadding={[8, 8, 8, 8]}
      rowCount={sections.length}
      categoryHeight={(_section, index) => ROW_HEIGHT + (hasSeparator(index) ? SEPARATOR_HEIGHT : 0)}
      onScroll={handleScroll}
      renderCategoryListItem={(section, index, onSelect, isSelected) => (
        <div key={section.key}>
          <Category
            section={section}
            isLastGeneric={index === lastGeneric}
            isSelected={isSelected}
            onSelect={onSelect}
          />

          {hasSeparator(index) && <hr className={styles.separator} />}
        </div>
      )}
    >
      {(select) =>
        hasShortcut &&
        isShortcutNeeded && (
          <Clickable className={styles.shortcut} onClick={() => select(firstPack)}>
            <StickerIcon size="md" color="currentColor" />
          </Clickable>
        )
      }
    </ExpressionPickerCategoryList>
  );
};
