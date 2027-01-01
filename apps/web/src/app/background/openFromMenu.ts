import { DiscordURL, type MenuPage } from '@discord/core';
import { openSettings } from '@/features/settings';
import { client } from '@/shared/lib/client';

const openWebsite = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

const PAGES: Record<MenuPage, () => void> = {
  settings: () => {
    // There are none before the login.
    if (client.stores.session.getState().isReady) {
      openSettings();
    }
  },

  help: () => void openWebsite(DiscordURL.Support),
  acknowledgements: () => void openWebsite(DiscordURL.Acknowledgements),
};

/** Answers the menu of the desktop app. Macs show it at the top of the screen. */
export const startOpeningFromMenu = () => {
  window.desktop?.menu.onOpen((page) => PAGES[page]());
};
