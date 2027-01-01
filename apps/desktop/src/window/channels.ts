/** The messages between the page and the main process. */
export const WINDOW_CHANNELS = {
  focus: 'window:focus',
  flash: 'window:flash',
  setBadge: 'window:set-badge',

  /** To the page, before the window closes. */
  closing: 'window:closing',

  /** The page's answer. */
  readyToClose: 'window:ready-to-close',
};
