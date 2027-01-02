import { useCallback, useEffect, useState, type RefObject } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

const findMentions = (scroller: HTMLElement) => {
  const { top, bottom } = scroller.getBoundingClientRect();

  const items = Array.from(scroller.querySelectorAll('[data-mentioned]'), (element) => {
    const rect = element.getBoundingClientRect();

    return { element, middle: rect.top + rect.height / 2 };
  });

  return {
    above: items.find(({ middle }) => middle < top)?.element,
    below: items.findLast(({ middle }) => middle > bottom)?.element,
  };
};

/** Whether there are mentions above or below what's visible, and a way to scroll to the furthest one. */
export const useHiddenMentions = (scrollerRef: RefObject<HTMLElement | null>) => {
  const [hidden, setHidden] = useState({ above: false, below: false });
  const unreads = useClientStore('guildUnreads', (state) => state.unreads);

  const update = useCallback(() => {
    if (!scrollerRef.current) {
      return;
    }

    const { above, below } = findMentions(scrollerRef.current);
    const next = { above: Boolean(above), below: Boolean(below) };

    setHidden((previous) => (previous.above === next.above && previous.below === next.below ? previous : next));
  }, [scrollerRef]);

  useEffect(update, [update, unreads]);

  useEffect(() => {
    const scroller = scrollerRef.current;

    if (!scroller) {
      return;
    }

    // Folders and DMs change how long the list is.
    const observer = new ResizeObserver(update);

    observer.observe(scroller);

    for (const child of scroller.children) {
      observer.observe(child);
    }

    scroller.addEventListener('scroll', update, { passive: true });

    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', update);
    };
  }, [scrollerRef, update]);

  const scrollTo = (side: 'above' | 'below') => {
    if (scrollerRef.current) {
      findMentions(scrollerRef.current)[side]?.scrollIntoView({ block: 'nearest' });
    }
  };

  return { hidden, scrollTo };
};
