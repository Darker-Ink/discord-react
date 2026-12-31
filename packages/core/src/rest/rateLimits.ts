import { wait } from '@core/lib';

const GLOBAL = 'global';

/** Discord counts these ids separately, all others share a limit. */
const MAJOR_IDS = /^\/(channels|guilds|webhooks)\/\d+/;

const getRoute = (method: string, path: string) => {
  const major = MAJOR_IDS.exec(path)?.[0] ?? '';

  return `${method} ${major}${path.slice(major.length).replaceAll(/\/\d{16,}/g, '/:id')}`;
};

/** Accounts are only told about a limit once they hit it, so this remembers how long each route is blocked. */
export const createRateLimits = () => {
  const blockedUntil = new Map<string, number>();

  return {
    /** Waits until the route can be used. */
    wait: async (method: string, path: string) => {
      const until = Math.max(blockedUntil.get(GLOBAL) ?? 0, blockedUntil.get(getRoute(method, path)) ?? 0);

      if (until > Date.now()) {
        await wait(until - Date.now());
      }
    },

    block: (method: string, path: string, seconds: number, isGlobal: boolean) => {
      blockedUntil.set(isGlobal ? GLOBAL : getRoute(method, path), Date.now() + seconds * 1000);
    },
  };
};
