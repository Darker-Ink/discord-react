import { DAY, HOUR } from '@discord/core';
import { client } from '@/shared/lib/client';
import { updateStore } from './updateStore';

const KEY = 'discord-react:update-shown-at';

interface Version {
  commit: string;
}

const getShownAt = () => Number(localStorage.getItem(KEY)) || null;

const isOutdated = async () => {
  const response = await fetch('/version.json', { cache: 'no-store' });
  const { commit } = (await response.json()) as Version;

  return commit !== import.meta.env.COMMIT;
};

/** At most once a day, as there can be many versions in an hour. A page that's new has the newest one anyway. */
const check = async (openedAt: number) => {
  if (Date.now() - (getShownAt() ?? openedAt) < DAY || updateStore.getState().state !== 'none') {
    return;
  }

  // Offline, or the server is down. The next check is soon enough.
  if (await isOutdated().catch(() => false)) {
    localStorage.setItem(KEY, String(Date.now()));
    updateStore.setState({ state: 'ready' });
  }
};

/** Looks for a newer version whenever it connects, and then every hour. */
export const startCheckingWebVersion = () => {
  const openedAt = Date.now();
  let interval: ReturnType<typeof setInterval>;

  client.subscribe('READY', () => {
    clearInterval(interval);
    interval = setInterval(() => void check(openedAt), HOUR);
    void check(openedAt);
  });
};
