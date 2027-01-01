import { useCallback, useState } from 'react';
import { getView } from '@/shared/lib/getView';

/** Put `endRef` on something at the end of the content. `hasReadAll` stays true once that was on the screen. */
export const useReadToEnd = () => {
  const [hasReadAll, setHasReadAll] = useState(false);

  const endRef = useCallback((element: HTMLElement | null) => {
    if (!element) {
      return undefined;
    }

    const observer = new (getView(element).IntersectionObserver)(
      (entries) => {
        if (entries.some(({ isIntersecting }) => isIntersecting)) {
          setHasReadAll(true);
        }
      },
      { threshold: 1 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { endRef, hasReadAll };
};
