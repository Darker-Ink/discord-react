import { useLayoutEffect, useRef } from 'react';

/** Tells the lists how high the panels over their bottom are. They grow while the user is in a voice channel. */
export const usePanelsHeight = () => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const panels = ref.current;

    if (!panels) {
      return;
    }

    const observer = new ResizeObserver(() => {
      panels.parentElement?.style.setProperty('--custom-app-panels-height', `${panels.offsetHeight}px`);
    });

    observer.observe(panels);

    return () => observer.disconnect();
  }, []);

  return ref;
};
