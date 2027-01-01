import { useRenderWindow } from 'discord-mana';
import { useEffect, useState, type RefObject } from 'react';

/** Whether something with `position: sticky` left its own place. It needs to stick 1 px outside of what's visible. */
export const useIsStuck = (ref: RefObject<HTMLElement | null>) => {
  const view = useRenderWindow() as Window & typeof globalThis;
  const [isStuck, setStuck] = useState(false);

  useEffect(() => {
    const observer = new view.IntersectionObserver(([entry]) => setStuck(entry.intersectionRatio < 1), {
      threshold: 1,
    });

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [view, ref]);

  return isStuck;
};
