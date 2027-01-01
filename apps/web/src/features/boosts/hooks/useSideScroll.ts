import { useEffect, useRef, useState } from 'react';

/** Whether there's more to the left and right of what shows. */
export const useSideScroll = () => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState({ hasMoreBefore: false, hasMoreAfter: false });

  useEffect(() => {
    const scroller = scrollerRef.current;

    if (!scroller) {
      return;
    }

    const update = () => {
      const room = scroller.scrollWidth - scroller.clientWidth;

      // Negative from right to left.
      const position = Math.abs(scroller.scrollLeft);
      const hasMoreBefore = room > 1 && position > 1;
      const hasMoreAfter = room > 1 && position < room - 1;

      setHidden((previous) => {
        return previous.hasMoreBefore === hasMoreBefore && previous.hasMoreAfter === hasMoreAfter
          ? previous
          : { hasMoreBefore, hasMoreAfter };
      });
    };

    const observer = new ResizeObserver(update);

    observer.observe(scroller);
    scroller.addEventListener('scroll', update, { passive: true });

    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', update);
    };
  }, []);

  return { scrollerRef, ...hidden };
};
