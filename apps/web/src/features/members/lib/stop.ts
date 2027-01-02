import type { MouseEvent } from 'react';

/** For buttons in a row that can be clicked itself. */
export const stop = (action: () => void) => (event: MouseEvent<HTMLElement>) => {
  event.preventDefault();
  event.stopPropagation();

  // Clicks in a menu of the row arrive here too.
  if (event.currentTarget.contains(event.target as Node)) {
    action();
  }
};
