import type { ReactNode } from 'react';

export interface PopoutWindowOptions {
  /** The same key opens the same window, in the place where it was last. */
  key: string;

  /** In pixels, for the first time. */
  width: number;

  height: number;

  /** A `tile` has no room for modals: they show in the app's own window. */
  kind: 'call' | 'tile';

  /** What's in the window belongs to it. */
  channelId: string;

  /** What's in it. It renders `PopoutWindow`. */
  render: () => ReactNode;
}

export interface OpenPopoutWindow {
  key: string;
  kind: PopoutWindowOptions['kind'];
  channelId: string;
  render: PopoutWindowOptions['render'];
  view: Window;

  /** Where React renders. Null until the window has its styles. */
  root: HTMLElement | null;

  /** In front of other apps. Only in the desktop app. */
  isOnTop: boolean;
}
