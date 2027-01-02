import { branding } from '@discord/settings';

/** Tells the desktop app whose icons its windows and the tray have. */
export const startDesktopBranding = () => {
  const appWindow = window.desktop?.window;

  if (!appWindow) {
    return;
  }

  branding.subscribe('isDiscord', (isDiscord) => appWindow.setBranding(isDiscord));
  appWindow.setBranding(branding.get('isDiscord'));
};
