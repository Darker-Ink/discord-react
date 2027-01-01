/** The messages between the page and the main process. */
export const SHORTCUT_CHANNELS = {
  set: 'shortcuts:set',

  /** To the page. */
  press: 'shortcuts:press',

  /** To the page. Whether one of the app's windows is in front. */
  focus: 'shortcuts:focus',
};
