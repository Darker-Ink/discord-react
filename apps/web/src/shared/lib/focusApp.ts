/** Brings the app's own window to the front. */
export const focusApp = () => {
  if (window.desktop) {
    window.desktop.window.focus();
  } else {
    window.focus();
  }
};
