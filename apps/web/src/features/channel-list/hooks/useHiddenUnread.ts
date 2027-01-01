import type { ListScrollerHandle } from 'discord-mana';
import { useCallback, useLayoutEffect, useState, type RefObject } from 'react';
import { findHiddenUnread, type HiddenUnread } from '@/features/channel-list/lib/hiddenUnread';
import type { ListItem } from '@/features/channel-list/lib/listItems';

const isSame = (a: HiddenUnread | null, b: HiddenUnread | null) => {
  return a?.type === b?.type && a?.row === b?.row && a?.position === b?.position && a?.mentionCount === b?.mentionCount;
};

/** The unread row, or the voice channel with people in it, to show a bar for. Call `update` when the list scrolls or changes its size. */
export const useHiddenUnread = (
  listRef: RefObject<ListScrollerHandle | null>,
  items: ListItem[],
  getHeight: (row: number) => number,
  paddingTop: number,
) => {
  const [hiddenUnread, setHiddenUnread] = useState<HiddenUnread | null>(null);

  const update = useCallback(() => {
    const scroller = listRef.current?.getScrollerNode();

    if (!scroller) {
      return;
    }

    const { scrollTop, clientHeight } = scroller;
    const viewport = { top: scrollTop, bottom: scrollTop + clientHeight };
    const next = findHiddenUnread(items, getHeight, paddingTop, viewport);

    setHiddenUnread((previous) => (isSame(previous, next) ? previous : next));
  }, [listRef, items, getHeight, paddingTop]);

  useLayoutEffect(update, [update]);

  return { hiddenUnread, update };
};
