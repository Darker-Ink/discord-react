import { useLayoutEffect, useRef, useState } from 'react';
import type { ListScrollerHandle } from 'discord-mana';
import type { QuickSwitcherRow } from '@/features/account/lib/quickSwitcher/types';

const canSelect = (row?: QuickSwitcherRow) => row !== undefined && row.type !== 'header';

/** Which row Enter picks. It goes back to the first one when the search changes, and skips the headers. */
export const useSelectedRow = (rows: QuickSwitcherRow[], query: string) => {
  const [selected, setSelected] = useState({ query, index: rows.findIndex(canSelect) });
  const listRef = useRef<ListScrollerHandle>(null);

  if (selected.query !== query) {
    setSelected({ query, index: rows.findIndex(canSelect) });
  }

  // There can be fewer rows than before for the same search.
  const index = canSelect(rows[selected.index]) ? selected.index : rows.findIndex(canSelect);

  // Scrolling moves other rows under the mouse, which shouldn't select them until it really moves.
  const isMouseIgnored = useRef(true);

  useLayoutEffect(() => {
    listRef.current?.scrollTo({ to: 0 });
  }, [query]);

  useLayoutEffect(() => {
    if (isMouseIgnored.current && index >= 0) {
      listRef.current?.scrollToIndex({ section: 0, row: index, padding: 10 });
    }
  }, [index]);

  const move = (step: 1 | -1) => {
    for (let distance = 1; distance <= rows.length; distance++) {
      const next = (index + step * distance + rows.length * 2) % rows.length;

      if (canSelect(rows[next])) {
        setSelected({ query, index: next });

        return;
      }
    }
  };

  return {
    listRef,
    selectedIndex: index,
    move,

    hover: (hoveredIndex: number) => {
      if (!isMouseIgnored.current) {
        setSelected({ query, index: hoveredIndex });
      }
    },

    /** Any key does this. */
    ignoreMouse: () => {
      isMouseIgnored.current = true;
    },

    handleMouseMove: () => {
      isMouseIgnored.current = false;
    },
  };
};
