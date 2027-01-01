import { API_VERSION, Routes, SECOND } from '@core/constants';
import type { ClientProperties } from '@core/clientProperties';
import type { Endpoints } from '@core/endpoints';
import { getRetryDelay, wait, waitUntilOnline } from '@core/lib';
import { APIError, isInvalidToken, type APIErrorBody } from './apiError';
import { createChallenges, type ChallengeHandlers } from './challenges';
import { createFingerprint } from './fingerprint';
import { createRateLimits } from './rateLimits';
import { createHeaders, encodeBody, parseBody, toSearch, type Method, type RequestOptions } from './request';

/** Servers that are busy or down for a moment. The ones above 524 come from proxies. */
const RETRIED_STATUSES: ReadonlySet<number> = new Set([502, 504, 507, 522, 523, 524, 598, 599]);

const READ_RETRIES = 3;
const RETRY_DELAYS = { first: SECOND / 2, longest: 5 * SECOND };

export interface RestOptions extends ChallengeHandlers {
  endpoints: Endpoints;
  getProperties: () => ClientProperties;
  getLocale: () => string;
  getToken: () => string | null;

  /** Discord doesn't accept the token anymore. */
  onInvalidToken: () => void;

  /** For every answer that isn't a success and isn't tried again. */
  onError?: (error: APIError) => void;
}

export const createRest = ({
  endpoints,
  getProperties,
  getLocale,
  getToken,
  onInvalidToken,
  onError,
  ...handlers
}: RestOptions) => {
  const rateLimits = createRateLimits();
  const challenges = createChallenges(handlers);

  const fingerprint = createFingerprint(() => {
    return methods.get(Routes.experiments, {
      query: { with_guild_experiments: true },
      withoutToken: true,
      retries: 0,
      waitsForRateLimits: false,
    });
  });

  let tokenCheck: Promise<unknown> | null = null;

  const handleInvalidToken = (path: string) => {
    if (path === Routes.me.root) {
      onInvalidToken();

      return;
    }

    // Some routes answer 401 for other reasons, so only this one ends the session.
    tokenCheck ??= methods
      .get(Routes.me.root, { retries: 0 })
      .catch(() => undefined)
      .finally(() => {
        tokenCheck = null;
      });
  };

  const send = async <Result>(method: Method, path: string, options: RequestOptions): Promise<Result> => {
    const { retries = method === 'GET' ? READ_RETRIES : 0, waitsForRateLimits = method === 'GET', signal } = options;
    const lane = rateLimits.enter(method, path, { throwsLimits: !waitsForRateLimits, canRetry: retries > 0, signal });

    const challenge = challenges.start();

    let failures = 0;

    const waitForRetry = async () => {
      await wait(getRetryDelay(failures, RETRY_DELAYS), signal);
      await waitUntilOnline(signal);
      signal?.throwIfAborted();
      failures += 1;
    };

    const request = async () => {
      const token = options.withoutToken ? null : getToken();
      const print = token === null && path !== Routes.experiments ? await fingerprint.get() : undefined;

      const response = await fetch(`${endpoints.api}/v${API_VERSION}${path}${toSearch(options.query)}`, {
        method,
        body: encodeBody(options.body),
        keepalive: options.keepalive,
        signal,
        headers: {
          ...(token && { Authorization: token }),
          ...(print && { 'X-Fingerprint': print }),
          ...(failures > 0 && { 'X-Failed-Requests': String(failures) }),
          ...createHeaders(getProperties(), getLocale(), options),
          ...challenge.getHeaders(),
        },
      });

      return { token, response, body: await parseBody(response) };
    };

    /** Does what's needed to send the request again. False when that doesn't help. */
    const canRepeat = async (error: APIError, response: Response) => {
      if (RETRIED_STATUSES.has(error.status) && failures < retries) {
        await waitForRetry();

        return true;
      }

      return lane.handle(error, response) || challenge.answer(error);
    };

    try {
      while (true) {
        await lane.wait();
        signal?.throwIfAborted();

        const answer = await request().catch((error: unknown) => {
          if (signal?.aborted || failures >= retries) {
            throw error;
          }

          return null;
        });

        if (!answer) {
          await waitForRetry();
          continue;
        }

        const { token, response, body } = answer;

        if (response.ok) {
          return body as Result;
        }

        const error = new APIError(response.status, (body ?? {}) as APIErrorBody);

        // A new login may have replaced the token by now.
        if (isInvalidToken(error) && token !== null && token === getToken()) {
          handleInvalidToken(path);
        }

        if (!(await canRepeat(error, response))) {
          onError?.(error);

          throw error;
        }
      }
    } finally {
      lane.leave();
    }
  };

  const createMethod = (method: Method) => {
    return <Result = void>(path: string, options: RequestOptions = {}) => send<Result>(method, path, options);
  };

  const methods = {
    get: createMethod('GET'),
    post: createMethod('POST'),
    put: createMethod('PUT'),
    patch: createMethod('PATCH'),
    delete: createMethod('DELETE'),
  };

  return {
    ...methods,

    /** For the body of a registration. Other requests without a token send it by themselves. */
    getFingerprint: fingerprint.get,

    /** Once there's an account. */
    clearFingerprint: fingerprint.clear,

    /** Asks for two-factor authentication again, for when someone else may use the client. */
    forgetMfa: challenges.forgetMfa,
  };
};

export type Rest = ReturnType<typeof createRest>;
