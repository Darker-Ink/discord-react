import { useEffect, useState, type RefObject } from 'react';

/** Whether a part of the element can be seen. */
export const useIsInView = (ref: RefObject<HTMLElement | null>) => {
  const [isInView, setInView] = useState(true);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? true));

    observer.observe(element);

    return () => observer.disconnect();
  }, [ref]);

  return isInView;
};
