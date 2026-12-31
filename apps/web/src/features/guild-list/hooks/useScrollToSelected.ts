import { useEffect, type RefObject } from 'react';

/** Keeps the open server visible, like after following a link to it. */
export const useScrollToSelected = (scrollerRef: RefObject<HTMLElement | null>, selectedId: string | null) => {
  useEffect(() => {
    scrollerRef.current?.querySelector('[data-selected]')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [scrollerRef, selectedId]);
};
