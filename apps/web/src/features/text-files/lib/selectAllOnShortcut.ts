import type { RefObject } from 'react';

const isTyping = () => {
  return document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement;
};

/** Ctrl+A or Cmd+A selects what's in the element, and not the whole app. Returns a function that stops it. */
export const selectAllOnShortcut = (ref: RefObject<HTMLElement | null>) => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'a' || !(event.metaKey || event.ctrlKey) || !ref.current || isTyping()) {
      return;
    }

    event.preventDefault();
    window.getSelection()?.selectAllChildren(ref.current);
  };

  document.addEventListener('keydown', onKeyDown);

  return () => document.removeEventListener('keydown', onKeyDown);
};
