import { useLayoutEffect, type RefObject } from 'react';

/** Keeps a text area as high as its text. */
export const useAutoHeight = (ref: RefObject<HTMLTextAreaElement | null>, text: string) => {
  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight + element.offsetHeight - element.clientHeight}px`;
  }, [ref, text]);
};
