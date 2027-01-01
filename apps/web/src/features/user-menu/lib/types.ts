import type { ReactNode } from 'react';

/** What a menu has when it's opened from a call. Menus read their children, so these are items, not components. */
export interface CallItems {
  /** Makes them large. */
  focus: ReactNode;

  /** What the user sees of the call. */
  view: ReactNode;
}
