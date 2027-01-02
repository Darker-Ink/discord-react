import { useLayoutEffect, type RefObject } from 'react';

const positions = new Map<string, number>();

/** When the user last went back or forward. Only then a page is the way it was left, other ways in start at the top. */
let movedAt = 0;

const JUST_NOW = 1000;

window.addEventListener('popstate', () => {
  movedAt = Date.now();
});

/** Goes back to where the user was in a page, for the browser's back button. */
export const useScrollMemory = (id: string, ref: RefObject<HTMLElement | null>) => {
  useLayoutEffect(() => {
    const scroller = ref.current;

    if (!scroller) {
      return;
    }

    if (Date.now() - movedAt < JUST_NOW) {
      scroller.scrollTop = positions.get(id) ?? 0;
    }

    const save = () => positions.set(id, scroller.scrollTop);

    scroller.addEventListener('scroll', save, { passive: true });

    return () => scroller.removeEventListener('scroll', save);
  }, [id, ref]);
};
