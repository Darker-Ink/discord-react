import { getUserSetting, type ExpressionLock, type Sticker } from '@discord/core';
import clsx from 'clsx';
import {
  ExpressionPickerList,
  InspectedExpressionChangeSource,
  NITRO_DIVIDER_HEIGHT,
  NITRO_END_HEIGHT,
  NitroDivider,
  NitroEnd,
  useActiveCategoryOnScroll,
  type ExpressionPickerListHandle,
  type ExpressionPickerStore,
} from 'discord-mana';
import { useRef, useSyncExternalStore, type RefObject } from 'react';
import type { useStickerNavigation } from '@/features/stickers/hooks/useStickerNavigation';
import type { StickerGrid as Grid } from '@/features/stickers/lib/stickerGrid';
import type { StickerCell, StickerSection } from '@/features/stickers/lib/stickerSections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFavoriteKeys } from '@/shared/hooks/useFavoriteKeys';
import { client } from '@/shared/lib/client';
import { AddStickerTile } from './AddStickerTile';
import { NoGuildStickers } from './NoGuildStickers';
import styles from './StickerGrid.module.css';
import { StickerHeading } from './StickerHeading';
import { StickerTile } from './StickerTile';

const HEADING_HEIGHT = 32;

/** Under the heading of a section that needs Nitro. */
const LOCKED_GAP = 16;

const NOTICE_HEIGHT = 54;

/** The next section counts as open shortly before it's at the top. */
const SCROLL_OFFSET = 20;

const LIST_PADDING: [number, number, number, number] = [0, 0, 0, 8];
const SEARCH_PADDING: [number, number, number, number] = [8, 0, 0, 8];

interface StickerGridProps {
  sections: StickerSection[];

  /** What's in each row of each section. Folded ones have none. */
  rowsBySection: StickerCell[][][];

  isSearching: boolean;
  grid: Grid;
  store: ExpressionPickerStore;
  listRef: RefObject<ExpressionPickerListHandle | null>;
  navigation: ReturnType<typeof useStickerNavigation>;
  getLock: (sticker: Sticker) => ExpressionLock | null;
  onSelect: (cell: StickerCell, event: { altKey: boolean }) => void;
  onClose: () => void;
}

export const StickerGrid = ({
  sections,
  rowsBySection,
  isSearching,
  grid,
  store,
  listRef,
  navigation,
  getLock,
  onSelect,
  onClose,
}: StickerGridProps) => {
  const isScrollingRef = useRef(false);

  const { activeCategoryIndex, inspectedExpressionPosition: inspected } = useSyncExternalStore(
    store.subscribeAll,
    store.getState,
  );

  const collapsedKeys = useClientStore('userSettings', ({ settings }) => {
    return getUserSetting(settings, 'stickerPickerCollapsedSections');
  });

  const favoriteIds = useFavoriteKeys('sticker');

  const handleScroll = useActiveCategoryOnScroll({
    activeCategoryIndex,
    listRef,
    isScrolling: isScrollingRef,
    scrollOffset: SCROLL_OFFSET,
    onActiveCategoryIndexChange: (index) => store.setActiveCategoryIndex(isSearching ? -1 : index),
  });

  const toggleSection = (key: string) => {
    client.settings.set(
      'stickerPickerCollapsedSections',
      collapsedKeys.includes(key) ? collapsedKeys.filter((other) => other !== key) : [...collapsedKeys, key],
    );
  };

  const isLastBeforeLocked = (index: number) => !sections[index].isLocked && !!sections.at(index + 1)?.isLocked;
  const isLastLocked = (index: number) => !!sections[index].isLocked && !sections.at(index + 1)?.isLocked;

  const hasNotice = (index: number) => {
    const { key, type, stickers } = sections[index];

    return type === 'guild' && stickers.length === 0 && !collapsedKeys.includes(key);
  };

  const getFooterHeight = (index: number) => {
    return (
      (hasNotice(index) ? NOTICE_HEIGHT : 0) +
      (isLastBeforeLocked(index) ? NITRO_DIVIDER_HEIGHT : 0) +
      (isLastLocked(index) ? NITRO_END_HEIGHT : 0)
    );
  };

  const renderRow = (sectionIndex: number, rowInSection: number) => {
    const section = sections[sectionIndex];

    const row = rowsBySection.slice(0, sectionIndex).flat().length + rowInSection;

    return (
      <div
        key={row}
        className={styles.row}
        style={{ gridTemplateColumns: `repeat(${grid.columns}, ${grid.tile}px)`, columnGap: grid.gap }}
        {...navigation.getRowProps(row)}
      >
        {rowsBySection[sectionIndex][rowInSection].map((cell, column) => {
          const isInspected = inspected.rowIndex === row && inspected.columnIndex === column;

          const common = {
            isInspected,
            size: grid.size,
            gridProps: navigation.getItemProps(column, row),

            onInspect: () => {
              if (isInspected || isScrollingRef.current || navigation.isUsingKeys()) {
                return;
              }

              if (!isSearching) {
                store.setActiveCategoryIndex(sectionIndex);
              }

              store.setInspectedExpressionPosition(column, row, InspectedExpressionChangeSource.MOUSE_EVENT);

              if (cell.type === 'sticker') {
                store.setSearchPlaceholder(cell.sticker.name);
              }
            },
          };

          return cell.type === 'add' ? (
            <AddStickerTile key="add" {...common} onClick={() => onSelect(cell, { altKey: false })} />
          ) : (
            <StickerTile
              key={cell.sticker.id}
              {...common}
              sticker={cell.sticker}
              isAlwaysMoving={grid.isAlwaysMoving}
              isFavorite={favoriteIds.includes(cell.sticker.id)}
              isLocked={!section.isLocked && getLock(cell.sticker) !== null}
              onClick={(event) => onSelect(cell, event)}
            />
          );
        })}
      </div>
    );
  };

  return (
    <ExpressionPickerList
      ref={listRef}
      stickyHeaders
      role="none presentation"
      listPadding={isSearching ? SEARCH_PADDING : LIST_PADDING}
      onScroll={handleScroll}
      rowCount={rowsBySection.flat().length}
      rowCountBySection={rowsBySection.map((rows) => rows.length)}
      rowHeight={grid.rowHeight}
      sectionHeaderHeight={(index) => {
        return sections[index].type === 'found' ? 0 : HEADING_HEIGHT + (sections[index].isLocked ? LOCKED_GAP : 0);
      }}
      sectionFooterHeight={getFooterHeight}
      renderSection={(index, children) => (
        <div
          key={sections[index].key}
          role="rowgroup"
          className={clsx(sections[index].isLocked && styles.locked, isLastLocked(index) && styles.lastLocked)}
        >
          {children}
        </div>
      )}
      renderSectionHeader={(index) =>
        sections[index].type !== 'found' && (
          <StickerHeading
            key="heading"
            section={sections[index]}
            isActive={activeCategoryIndex === index}
            isCollapsed={collapsedKeys.includes(sections[index].key)}
            onToggle={() => toggleSection(sections[index].key)}
          />
        )
      }
      renderRow={(_row, { sectionIndex, sectionRowIndex }) => renderRow(sectionIndex, sectionRowIndex)}
      renderSectionFooter={(index) => (
        <div key="footer">
          {hasNotice(index) && <NoGuildStickers guildId={sections[index].key} onClose={onClose} />}
          {isLastBeforeLocked(index) && <NitroDivider />}
          {isLastLocked(index) && <NitroEnd />}
        </div>
      )}
    />
  );
};
