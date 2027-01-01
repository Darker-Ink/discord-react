import { useLayoutEffect, useRef, useState } from 'react';

interface ItemSize {
  size: number;
  gap: number;
}

/** How many items fit in one line of the element. */
export const useVisibleCount = ({ size, gap }: ItemSize) => {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const measure = () => setCount(Math.floor((element.offsetWidth + gap) / (size + gap)));
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(element);

    return () => observer.disconnect();
  }, [size, gap]);

  return { ref, count };
};
