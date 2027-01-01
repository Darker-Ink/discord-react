import { client } from '@/shared/lib/client';

const KEY = 'discord-react:reloaded-at';

/** When it still fails after a reload, another one won't help. */
const PAUSE = 60_000;

/** The files of an old version are gone once a new one is published, and a page that's still open can need them. */
export const startReloadingAfterUpdates = () => {
  window.addEventListener('vite:preloadError', () => {
    const isInCall = client.stores.ownVoice.getState().channelId !== null;
    const wasReloaded = Date.now() - Number(sessionStorage.getItem(KEY)) < PAUSE;

    if (!isInCall && !wasReloaded) {
      sessionStorage.setItem(KEY, String(Date.now()));
      location.reload();
    }
  });
};
