import { SECOND } from '@core/constants';
import { wait } from '@core/lib';
import type { APIError } from './apiError';

const GLOBAL = 'global';

/** Discord counts these ids separately, all others share a limit. */
const MAJOR_IDS = /^\/(channels|guilds|webhooks)\/\d+/;

/** Too many requests, or Discord can't handle any more of them. */
const LIMIT_STATUSES: ReadonlySet<number> = new Set([429, 503]);

/** How long a route stays blocked when Discord doesn't say it. */
const DEFAULT_LIMIT = 5 * SECOND;

/** How often one request can run into them. */
const MAX_HITS = 5;

/** Longer waits fail instead, so the user sees what's going on. */
const LONGEST_WAIT = 60 * SECOND;

interface Limit {
  until: number;

  /** What Discord answered. Requests that can't wait fail with it too. */
  error: APIError;
}

export interface LaneOptions {
  /** Fails when it runs into a limit itself, but waits for one that's already there. */
  throwsLimits: boolean;

  /** Sends the request again when Discord can't handle it. */
  canRetry: boolean;

  signal?: AbortSignal;
}

/** Undefined when Discord doesn't say it. */
const getRetryAfter = ({ body }: APIError, response: Response) => {
  const seconds = Number(body.retry_after ?? response.headers.get('Retry-After'));

  return seconds > 0 ? seconds * SECOND : undefined;
};

const getRoute = (method: string, path: string) => {
  const major = MAJOR_IDS.exec(path)?.[0] ?? '';
  const rest = path.slice(major.length).replaceAll(/\/\d{16,}/g, '/:id');

  return `${method} ${major}${rest.replace(/\/reactions\/[^/]+/, '/reactions/:emoji')}`;
};

/** Accounts are only told about a limit once they hit it, so this remembers how long each route is blocked. */
export const createRateLimits = () => {
  const limits = new Map<string, Limit>();

  /** The end of the line for each blocked route. */
  const lines = new Map<string, Promise<void>>();

  const getLimit = (route: string) => {
    const [longest] = [limits.get(GLOBAL), limits.get(route)]
      .filter((limit) => limit !== undefined)
      .sort((a, b) => b.until - a.until);

    return longest && longest.until > Date.now() ? longest : null;
  };

  return {
    /**
     * A request's place among the others for its route. When a limit ends they go one by one and in order, or most would
     * run into it again. Always call `leave` in the end.
     */
    enter: (method: string, path: string, { throwsLimits, canRetry, signal }: LaneOptions) => {
      const route = getRoute(method, path);
      let release: (() => void) | undefined;
      let hits = 0;

      const checkPatience = (limit: Limit | null) => {
        if (limit && !throwsLimits && limit.until - Date.now() > LONGEST_WAIT) {
          throw limit.error;
        }
      };

      const lineUp = async () => {
        const { promise, resolve } = Promise.withResolvers<void>();
        const previous = lines.get(route);

        lines.set(route, promise);

        release = () => {
          resolve();

          if (lines.get(route) === promise) {
            lines.delete(route);
          }
        };

        await previous;
      };

      return {
        /** Waits until the request can go out. */
        wait: async () => {
          checkPatience(getLimit(route));

          if (!release && (getLimit(route) || lines.has(route))) {
            await lineUp();
          }

          for (let limit = getLimit(route); limit; limit = getLimit(route)) {
            checkPatience(limit);
            await wait(limit.until - Date.now(), signal);
            signal?.throwIfAborted();
          }
        },

        /** Remembers the limit when the error is one. True when the request can go out again after it. */
        handle: (error: APIError, response: Response) => {
          const isRateLimit = error.status === 429;

          // Limits with a code, like slow mode, are about what the user does. They have to see those.
          if (!LIMIT_STATUSES.has(error.status) || (isRateLimit && error.code !== 0)) {
            return false;
          }

          const duration = getRetryAfter(error, response);
          const isGlobal = error.body.global === true || response.headers.has('X-RateLimit-Global');
          const key = isGlobal ? GLOBAL : route;
          const until = Date.now() + (duration ?? DEFAULT_LIMIT);

          if (until > (limits.get(key)?.until ?? 0)) {
            limits.set(key, { until, error });
          }

          hits += 1;

          // Without a time it's a ban from the proxy. More requests make that longer.
          return !throwsLimits && hits < MAX_HITS && (isRateLimit ? duration !== undefined : canRetry);
        },

        leave: () => release?.(),
      };
    },
  };
};
