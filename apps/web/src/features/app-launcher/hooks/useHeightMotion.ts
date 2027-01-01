import { useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

const DURATION = 200;

/** More than this at once would be too fast to follow. */
const MAX_CHANGE = 680;

/** Lets a list grow to all of its rows, or shrink to the first ones. All rows have to be there while it moves. */
export const useHeightMotion = (isExpanded: boolean, collapsedCount: number) => {
  const ref = useRef<HTMLDivElement>(null);
  const isReduced = useReducedMotion();
  const [settled, setSettled] = useState(isExpanded);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element || settled === isExpanded) {
      return undefined;
    }

    const row = element.children[collapsedCount - 1] as HTMLElement;
    const collapsed = row.getBoundingClientRect().bottom - element.getBoundingClientRect().top;
    const expanded = Math.min(element.scrollHeight, collapsed + MAX_CHANGE);
    const heights = (isExpanded ? [collapsed, expanded] : [expanded, collapsed]).map((height) => `${height}px`);
    const motion = element.animate({ height: heights }, { duration: isReduced ? 0 : DURATION, easing: 'ease-in-out' });

    motion.onfinish = () => setSettled(isExpanded);

    return () => motion.cancel();
  }, [isExpanded, settled, collapsedCount, isReduced]);

  return { ref, isMoving: settled !== isExpanded };
};
