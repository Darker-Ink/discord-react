import {
  CategoryPill,
  Clickable,
  ExpressionGuildIcon,
  ExpressionPickerCategoryList,
  Tooltip,
  type ExpressionPickerListHandle,
  type ExpressionPickerStore,
} from 'discord-mana';
import clsx from 'clsx';
import { useRef, useState, type RefObject } from 'react';
import type { SoundSection } from '@/features/soundboard/lib/soundSections';
import styles from './SoundCategories.module.css';
import { getSectionName, SECTION_ICONS } from './SoundSectionHeading';

/** With the space under it, in pixels. */
const ROW_HEIGHT = 40;

interface CategoryProps {
  section: SoundSection;
  isSelected: boolean;
  isLocked: boolean;
  onSelect: () => void;
}

const Category = ({ section, isSelected, isLocked, onSelect }: CategoryProps) => {
  const [isHovered, setHovered] = useState(false);
  const Icon = section.type === 'guild' ? null : SECTION_ICONS[section.type];

  return (
    <Tooltip text={getSectionName(section)} position="right">
      <Clickable
        className={clsx(styles.category, Icon && styles.plain, isSelected && styles.selected)}
        aria-label={getSectionName(section)}
        onClick={onSelect}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <CategoryPill className={styles.pill} size="small" selected={isSelected} hovered={isHovered} />

        {section.type === 'guild' ? (
          <ExpressionGuildIcon guild={{ ...section.guild, emojis: [] }} isSelected={isSelected} isLocked={isLocked} />
        ) : (
          Icon && <Icon className={styles.icon} size="custom" width={24} height={24} color="currentColor" />
        )}
      </Clickable>
    </Tooltip>
  );
};

interface SoundCategoriesProps {
  sections: SoundSection[];
  store: ExpressionPickerStore;
  listRef: RefObject<ExpressionPickerListHandle | null>;

  /** The sounds of other servers need Nitro. */
  getIsLocked: (section: SoundSection) => boolean;
}

/** Jumps to a part of the picker. */
export const SoundCategories = ({ sections, store, listRef, getIsLocked }: SoundCategoriesProps) => {
  const categoryListRef = useRef<ExpressionPickerListHandle>(null);

  return (
    <ExpressionPickerCategoryList
      categoryListRef={categoryListRef}
      expressionsListRef={listRef}
      className={styles.categories}
      categories={sections}
      store={store}
      listPadding={[8, 8, 0, 8]}
      rowCount={sections.length}
      categoryHeight={ROW_HEIGHT}
      renderCategoryListItem={(section, _index, onSelect, isSelected) => (
        <Category
          key={section.key}
          section={section}
          isSelected={isSelected}
          isLocked={getIsLocked(section)}
          onSelect={onSelect}
        />
      )}
    />
  );
};
