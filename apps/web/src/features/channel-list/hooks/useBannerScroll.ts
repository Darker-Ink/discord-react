import { useCallback, useRef, useState } from 'react';

/** How much of the banner is under the name of the server. */
export const BANNER_HEIGHT = 84;

/** The banner is gone when the list scrolled this far. */
const BANNER_SCROLL = 88;

/** Hides the banner while the channels scroll. It's done without rendering, so it keeps up with the scrolling. */
export const useBannerScroll = () => {
  const headerRef = useRef<HTMLElement>(null);
  const [isScrolledAway, setIsScrolledAway] = useState(false);

  const onScroll = useCallback((scrollTop: number) => {
    const visiblePart = Math.max(0, 1 - scrollTop / BANNER_SCROLL);

    headerRef.current?.style.setProperty('--banner-visible-part', String(visiblePart));
    setIsScrolledAway(visiblePart === 0);
  }, []);

  return { headerRef, isScrolledAway, onScroll };
};
