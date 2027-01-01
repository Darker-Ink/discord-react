import { useEffect, useEffectEvent, useState } from 'react';

const SETTLE_TIME = 50;

/** Calls back when an element has stopped changing its size. Give `setElement` to the element as its ref. */
export const useSettled = (onSettled: () => void) => {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const settle = useEffectEvent(onSettled);

  useEffect(() => {
    if (!element) {
      return;
    }

    let timeout: ReturnType<typeof setTimeout> | undefined;

    const observer = new ResizeObserver(() => {
      clearTimeout(timeout);
      timeout = setTimeout(() => settle(), SETTLE_TIME);
    });

    observer.observe(element);

    return () => {
      clearTimeout(timeout);
      observer.disconnect();
    };
  }, [element]);

  return setElement;
};
