import type { SyntheticEvent } from 'react';

/** For a link in a row that can be clicked itself. */
export const openInNewTab = (url: string) => (event: SyntheticEvent) => {
  event.stopPropagation();
  window.open(url, '_blank', 'noopener,noreferrer');
};
