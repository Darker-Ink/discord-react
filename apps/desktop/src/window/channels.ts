/** The messages between the page and the main process. */
export const WINDOW_CHANNELS = {
  minimize: 'window:minimize',
  maximize: 'window:maximize',
  close: 'window:close',
  focus: 'window:focus',
  allowPopout: 'window:allow-popout',
  setOnTop: 'window:set-on-top',
  flash: 'window:flash',
  setBadge: 'window:set-badge',
  setBranding: 'window:set-branding',

  /** To the page, before the window closes. */
  closing: 'window:closing',

  /** The page's answer. */
  readyToClose: 'window:ready-to-close',
};
