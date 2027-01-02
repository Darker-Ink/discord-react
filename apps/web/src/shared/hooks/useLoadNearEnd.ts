import type { AdvancedScrollerHandle } from 'discord-mana';
import { useCallback, useRef } from 'react';

const DISTANCE = 250;

/** Loads more when the user scrolls near the end of a list. Give both to the scroller. */
export const useLoadNearEnd = (load: () => void, distance = DISTANCE) => {
  const ref = useRef<AdvancedScrollerHandle>(null);

  const onScroll = useCallback(() => {
    const node = ref.current?.getScrollerNode();

    if (node && node.scrollHeight - node.scrollTop - node.offsetHeight < distance) {
      load();
    }
  }, [load, distance]);

  return { ref, onScroll };
};
