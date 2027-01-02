import type { KeyboardEvent } from 'react';

/** The arrow keys, for both directions. */
const ARROWS: Partial<Record<string, 'ArrowLeft' | 'ArrowRight'>> = { ArrowUp: 'ArrowLeft', ArrowDown: 'ArrowRight' };

/** Where a key moves the focus to, from the tab at `index`. */
const getNextIndex = (key: string, index: number, count: number) => {
  switch (key) {
    case 'ArrowLeft':
      return (index - 1 + count) % count;

    case 'ArrowRight':
      return (index + 1) % count;

    case 'Home':
      return 0;

    case 'End':
      return count - 1;

    default:
      return null;
  }
};

/** For `onKeyDown` of a tab list: the arrow keys, Home and End move the focus, nothing opens yet. */
export const moveTabFocus = (
  event: KeyboardEvent<HTMLElement>,
  direction: 'horizontal' | 'vertical' = 'horizontal',
) => {
  const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')];
  const index = tabs.findIndex((tab) => tab === document.activeElement);
  const key = direction === 'vertical' ? (ARROWS[event.key] ?? event.key.replace(/^Arrow.*/, '')) : event.key;
  const next = getNextIndex(key, index, tabs.length);

  if (next !== null) {
    event.preventDefault();
    tabs[next]?.focus();
  }
};
