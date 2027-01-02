export interface Shortcut {
  /** Returns false when it isn't for anything right now, and then the browser gets the key. `keys` are the ones that were pressed. */
  run: (event: KeyboardEvent, keys: string) => unknown;

  /** Gets the key before anything on the page. */
  isFirst?: boolean;

  /** Goes on while the key is held. */
  canRepeat?: boolean;

  /** Also works in the windows that the app opens, and not only in its own. */
  isForPopouts?: boolean;
}
