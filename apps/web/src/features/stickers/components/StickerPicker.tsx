import { getUserSetting, type Channel, type Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  createExpressionPickerStore,
  getGridItemId,
  SearchBar,
  Spinner,
  type ExpressionPickerListHandle,
} from 'discord-mana';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useStickerLock } from '@/features/stickers/hooks/useStickerLock';
import { STICKER_GRID_ID, useStickerNavigation } from '@/features/stickers/hooks/useStickerNavigation';
import { useStickerPacks } from '@/features/stickers/hooks/useStickerPacks';
import { useStickerSections } from '@/features/stickers/hooks/useStickerSections';
import { setFavoriteSticker } from '@/features/stickers/lib/favoriteStickers';
import { findStickers } from '@/features/stickers/lib/findStickers';
import { takeOpenedPack } from '@/features/stickers/lib/openedPackStore';
import { getStickerGrid, toRows } from '@/features/stickers/lib/stickerGrid';
import { getCells, type StickerCell, type StickerSection } from '@/features/stickers/lib/stickerSections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFavoriteKeys } from '@/shared/hooks/useFavoriteKeys';
import { client } from '@/shared/lib/client';
import { NoStickersFound } from './NoStickersFound';
import { StickerCategories } from './StickerCategories';
import { StickerGrid } from './StickerGrid';
import { StickerInspector } from './StickerInspector';
import styles from './StickerPicker.module.css';

/** Of the list of categories, and the borders, in pixels. */
const RAIL_WIDTH = 50;

/** What Discord saves the folded ones of a search under. */
const LOCKED_RESULTS_KEY = 'sticker-search-nitro';

interface StickerPickerProps {
  channel: Channel;

  /** In pixels. */
  width: number;

  onSelect: (sticker: Sticker) => void;
  onClose: () => void;
}

export const StickerPicker = ({ channel, width, onSelect, onClose }: StickerPickerProps) => {
  const [store] = useState(() => createExpressionPickerStore(true));
  const { searchQuery: query, ...state } = useSyncExternalStore(store.subscribeAll, store.getState);
  const listRef = useRef<ExpressionPickerListHandle>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const isLoaded = useStickerPacks() !== undefined;
  const getLock = useStickerLock(channel);
  const sections = useStickerSections(channel, getLock);
  const grid = useMemo(() => getStickerGrid(width - RAIL_WIDTH), [width]);

  const collapsedKeys = useClientStore('userSettings', ({ settings }) => {
    return getUserSetting(settings, 'stickerPickerCollapsedSections');
  });

  const favoriteIds = useFavoriteKeys('sticker');

  const shown = useMemo((): StickerSection[] => {
    if (query === '') {
      return sections;
    }

    const found = findStickers(query);
    const sendable = found.filter((sticker) => getLock(sticker) === null);
    const locked = found.filter((sticker) => getLock(sticker) === 'nitro');

    return [
      { key: 'found', type: 'found' as const, stickers: sendable },
      { key: LOCKED_RESULTS_KEY, type: 'foundLocked' as const, stickers: locked, isLocked: true },
    ].filter(({ stickers }) => stickers.length > 0);
  }, [query, sections, getLock]);

  const rowsBySection = useMemo(
    () => shown.map((section) => (collapsedKeys.includes(section.key) ? [] : toRows(getCells(section), grid.columns))),
    [shown, collapsedKeys, grid],
  );

  const rows = useMemo(() => rowsBySection.flat(), [rowsBySection]);

  const select = (cell: StickerCell, { altKey }: { altKey: boolean }) => {
    if (cell.type === 'add') {
      void serverSettingsModals.sticker.open({ guild: cell.guild });

      return;
    }

    const { sticker } = cell;

    if (getLock(sticker) !== null) {
      return;
    }

    if (altKey) {
      setFavoriteSticker(sticker, !favoriteIds.includes(sticker.id));

      return;
    }

    client.settings.recordUse('sticker', sticker.id);
    onSelect(sticker);
  };

  const navigation = useStickerNavigation({ store, listRef, rows, onSelect: select });

  useEffect(() => searchRef.current?.focus(), [isLoaded]);

  // It can be opened for a pack. They're there once it's loaded.
  useEffect(() => {
    const packId = isLoaded ? takeOpenedPack(channel.id) : null;
    const index = sections.findIndex(({ key }) => key === packId);

    if (index >= 0) {
      store.setActiveCategoryIndex(index);
      listRef.current?.scrollToSectionTop(index);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it opens.
  }, [isLoaded]);

  const search = (text: string) => {
    store.setActiveCategoryIndex(text === '' ? 0 : -1);
    store.setInspectedExpressionPosition(0, 0);
    store.setSearchPlaceholder(null);
    store.setSearchQuery(text);
    listRef.current?.scrollTo(0);
  };

  if (!isLoaded) {
    return (
      <div role="tabpanel" className={styles.loading}>
        <Spinner />
      </div>
    );
  }

  const { rowIndex, columnIndex } = state.inspectedExpressionPosition;
  const inspected = rows.at(rowIndex)?.at(columnIndex);

  return (
    <div role="tabpanel" className={styles.picker} onMouseMove={navigation.onMouseMove}>
      <div className={styles.header}>
        <SearchBar
          ref={searchRef}
          autoFocus
          query={query}
          placeholder={state.searchPlaceholder ?? intl.string(t.SEARCH_FOR_STICKER)}
          onChange={search}
          onClear={() => search('')}
          onKeyDown={navigation.containerProps.onKeyDown}
          inputProps={{
            'aria-haspopup': 'grid',
            'aria-controls': STICKER_GRID_ID,
            'aria-expanded': true,
            'aria-activedescendant': state.hasInteracted
              ? getGridItemId(STICKER_GRID_ID, columnIndex, rowIndex)
              : undefined,
          }}
        />
      </div>

      <StickerCategories sections={sections} store={store} listRef={listRef} />

      <div id={STICKER_GRID_ID} className={styles.list} {...navigation.containerProps}>
        {shown.length === 0 ? (
          <NoStickersFound
            onSearch={(text) => {
              search(text);
              searchRef.current?.focus();
            }}
          />
        ) : (
          <StickerGrid
            sections={shown}
            rowsBySection={rowsBySection}
            isSearching={query !== ''}
            grid={grid}
            store={store}
            listRef={listRef}
            navigation={navigation}
            getLock={getLock}
            onSelect={select}
            onClose={onClose}
          />
        )}
      </div>

      {inspected && (
        <div className={styles.inspector}>
          <StickerInspector cell={inspected} />
        </div>
      )}
    </div>
  );
};
