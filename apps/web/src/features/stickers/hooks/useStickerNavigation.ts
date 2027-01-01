import {
  GridActionType,
  InspectedExpressionChangeSource,
  useGridNavigator,
  type ExpressionPickerListHandle,
  type ExpressionPickerStore,
} from 'discord-mana';
import { useCallback, useEffect, useMemo, useRef, type KeyboardEvent, type RefObject } from 'react';
import type { StickerCell } from '@/features/stickers/lib/stickerSections';

export const STICKER_GRID_ID = 'sticker-picker-grid';

const { UPDATE_COLUMN_COUNTS, SET_FOCUSED_POSITION, SELECT_FOCUSED_ITEM } = GridActionType;
const OTHER_ACTIONS: string[] = [UPDATE_COLUMN_COUNTS, SET_FOCUSED_POSITION, SELECT_FOCUSED_ITEM];

interface StickerNavigationOptions {
  store: ExpressionPickerStore;
  listRef: RefObject<ExpressionPickerListHandle | null>;

  /** What's in each row that isn't folded. */
  rows: StickerCell[][];

  onSelect: (cell: StickerCell, event: KeyboardEvent) => void;
}

/** The arrow keys go through the stickers, while the search keeps the focus. */
export const useStickerNavigation = ({ store, listRef, rows, onSelect }: StickerNavigationOptions) => {
  /** The mouse hovers what scrolls by under it, which doesn't count then. */
  const isUsingKeysRef = useRef(false);

  const { dispatch, getItemProps, getRowProps, getContainerProps } = useGridNavigator({
    navId: STICKER_GRID_ID,
    columnCounts: useMemo(() => rows.map((row) => row.length), [rows]),
    autoFocusElement: false,
    useVirtualFocus: true,

    onDispatch: useCallback(
      (_state: unknown, next: { focusedX: number; focusedY: number }, action: { type: string }) => {
        if (OTHER_ACTIONS.includes(action.type)) {
          return;
        }

        isUsingKeysRef.current = true;

        store.setInspectedExpressionPosition(
          next.focusedX,
          next.focusedY,
          InspectedExpressionChangeSource.GRID_NAVIGATOR_EVENT,
        );

        listRef.current?.scrollRowIntoView(next.focusedY);
      },
      [store, listRef],
    ),

    onSelect: (x: number, y: number, event: KeyboardEvent) => {
      const cell = rows.at(y)?.at(x);

      if (cell) {
        onSelect(cell, event);
      }
    },
  });

  useEffect(() => {
    return store.subscribe(
      (state) => state.inspectedExpressionPosition,
      ({ columnIndex, rowIndex, source }) => {
        if (source !== InspectedExpressionChangeSource.GRID_NAVIGATOR_EVENT) {
          dispatch({ type: SET_FOCUSED_POSITION, x: columnIndex, y: rowIndex });
        }
      },
    );
  }, [store, dispatch]);

  return {
    isUsingKeys: () => isUsingKeysRef.current,

    onMouseMove: () => {
      isUsingKeysRef.current = false;
    },

    getItemProps,
    getRowProps,
    containerProps: getContainerProps(),
  };
};
