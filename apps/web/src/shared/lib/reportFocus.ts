import { client } from './client';

const isLooking = () => document.visibilityState === 'visible' && document.hasFocus();

/** Tells the core whether the user is looking at the app, so that messages behind another window stay unread. */
export const startFocusReports = () => {
  const report = () => client.views.setFocused(isLooking());

  window.addEventListener('focus', report);
  window.addEventListener('blur', report);
  document.addEventListener('visibilitychange', report);
  report();
};
