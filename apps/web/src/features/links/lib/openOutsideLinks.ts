import { client } from '@/shared/lib/client';
import { findAppAction } from './openInApp';

/** `discord://-/channels/1/2` is the same place as on Discord's website. */
const toWebsite = (link: string) => {
  const { pathname, search } = new URL(link);

  return `https://discord.com/${pathname.replace(/^\/+/, '')}${search}`;
};

/** Links in other programs, like a browser, can open the desktop app. */
export const startOpeningOutsideLinks = () => {
  let pending: string | null = null;

  const open = () => {
    if (pending !== null && client.stores.session.getState().isReady) {
      findAppAction(pending)?.();
      pending = null;
    }
  };

  // Nothing is known about servers and channels before it.
  client.subscribe('READY', () => queueMicrotask(open));

  window.desktop?.links.onOpen((link) => {
    pending = toWebsite(link);
    open();
  });
};
