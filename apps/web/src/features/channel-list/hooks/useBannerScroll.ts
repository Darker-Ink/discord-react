import { useCallback, useRef, useState } from 'react';

/** How much of the banner is under the name of the server. */
export const BANNER_HEIGHT = 84;

/** Moves the banner up with the channels. It's done without rendering, so it keeps up with the scrolling. */
export const useBannerScroll = () => {
  const headerRef = useRef<HTMLElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const onScroll = useCallback((scrollTop: number) => {
    headerRef.current?.style.setProperty('--banner-offset', String(Math.min(scrollTop, BANNER_HEIGHT)));
    setIsScrolled(scrollTop > 0);
  }, []);

  return { headerRef, isScrolled, onScroll };
};
