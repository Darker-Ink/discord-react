import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { ListScrollerHandle } from 'discord-mana';

/** Moves through the rows with the arrow keys while the search keeps the focus. Enter picks one. */
export const useActiveRow = (rowCount: number, query: string, onPick: (row: number) => void) => {
  const listRef = useRef<ListScrollerHandle>(null);
  const [activeRow, setActiveRow] = useState(-1);
  const [lastQuery, setLastQuery] = useState(query);

  // Enter picks the best match right after typing.
  if (query !== lastQuery) {
    setLastQuery(query);
    setActiveRow(query ? 0 : -1);
  }

  useEffect(() => {
    if (query !== '') {
      listRef.current?.scrollToTop();
    }
  }, [query]);

  const moveTo = (row: number) => {
    setActiveRow(row);
    listRef.current?.scrollToIndex({ section: 0, row, padding: 8 });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (rowCount === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveTo((activeRow + 1) % rowCount);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveTo(activeRow <= 0 ? rowCount - 1 : activeRow - 1);
    } else if (event.key === 'Enter' && activeRow >= 0 && activeRow < rowCount) {
      event.preventDefault();
      onPick(activeRow);
    }
  };

  return { listRef, activeRow, setActiveRow, handleKeyDown };
};
