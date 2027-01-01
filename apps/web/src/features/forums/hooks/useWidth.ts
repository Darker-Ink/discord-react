import { useCallback, useState } from 'react';

/** The width of an element, for what can't be done in CSS. Give `ref` to the element. */
export const useWidth = () => {
  const [width, setWidth] = useState(0);

  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([{ contentRect }]) => setWidth(contentRect.width));

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { ref, width };
};
