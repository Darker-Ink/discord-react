import { API_VERSION } from '@core/constants';
import { encodeProperties, type ClientProperties } from '@core/clientProperties';
import type { Endpoints } from '@core/endpoints';
import { getRetryDelay, wait } from '@core/lib';
import { APIError, isInvalidToken, type APIErrorBody } from './apiError';
import { getCaptchaChallenge, getCaptchaHeaders, type CaptchaHandler } from './captcha';
import { createRateLimits } from './rateLimits';

const MAX_ATTEMPTS = 5;

const RETRY_DELAYS = { first: 500, longest: 5000 };

/** From the proxies in front of Discord, when the API is down. */
const UNREACHABLE_STATUSES = new Set([502, 504, 507, 522, 523, 524, 598, 599]);

/** Waits longer than this fail instead, so the user sees what's going on. */
const LONGEST_WAIT = 60;

export type Query = Record<string, string | number | boolean | undefined>;

export interface RequestOptions {
  query?: Query;

  /** Sent as JSON. */
  body?: unknown;

  headers?: Record<string, string>;

  /** For requests before there's an account, like the login. */
  withoutToken?: boolean;

  /** Fails right away instead of trying again later, so a form can say so. */
  failWhenRateLimited?: boolean;

  /** How often it's sent again when Discord can't be reached. */
  retries?: number;

  signal?: AbortSignal;
}

export interface RestOptions {
  endpoints: Endpoints;
  getProperties: () => ClientProperties;
  getToken: () => string | null;

  /** Without it, captchas fail the request. */
  onCaptcha?: CaptchaHandler;

  /** Discord doesn't accept the token anymore. */
  onInvalidToken: () => void;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const toSearch = (query: Query) => {
  const entries = Object.entries(query).filter(([, value]) => value !== undefined);

  return entries.length > 0 ? `?${new URLSearchParams(entries.map(([name, value]) => [name, String(value)]))}` : '';
};

const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();

  try {
    return text === '' ? undefined : JSON.parse(text);
  } catch {
    // Proxies in front of Discord answer with HTML.
    return undefined;
  }
};

export const createRest = ({ endpoints, getProperties, getToken, onCaptcha, onInvalidToken }: RestOptions) => {
  const rateLimits = createRateLimits();

  const createHeaders = ({ body, headers }: RequestOptions, token: string | null) => {
    const properties = getProperties();

    return {
      'X-Super-Properties': encodeProperties(properties),
      'X-Discord-Locale': properties.system_locale,
      'X-Discord-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...(token && { Authorization: token }),
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...headers,
    };
  };

  const send = async <Result>(
    method: Method,
    path: string,
    options: RequestOptions,
    attempt: number,
  ): Promise<Result> => {
    await rateLimits.wait(method, path);

    const token = options.withoutToken ? null : getToken();

    const canRetry = attempt <= (options.retries ?? 0);

    const retry = async () => {
      await wait(getRetryDelay(attempt - 1, RETRY_DELAYS));

      return send<Result>(method, path, options, attempt + 1);
    };

    const response = await fetch(`${endpoints.api}/v${API_VERSION}${path}${toSearch(options.query ?? {})}`, {
      method,
      headers: createHeaders(options, token),
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    }).catch((error: unknown) => {
      if (canRetry && !options.signal?.aborted) {
        return null;
      }

      throw error;
    });

    if (response === null || (canRetry && UNREACHABLE_STATUSES.has(response.status))) {
      return retry();
    }

    const body = await parseBody(response);

    if (response.ok) {
      return body as Result;
    }

    const error = new APIError(response.status, (body ?? {}) as APIErrorBody);

    // A new login may have replaced the token by now.
    if (isInvalidToken(error) && token !== null && token === getToken()) {
      onInvalidToken();
    }

    if (attempt >= MAX_ATTEMPTS) {
      throw error;
    }

    if (response.status === 429) {
      const seconds = Number(error.body.retry_after ?? response.headers.get('Retry-After') ?? 1);

      if (seconds > LONGEST_WAIT) {
        throw error;
      }

      rateLimits.block(method, path, seconds, error.body.global === true);

      if (options.failWhenRateLimited) {
        throw error;
      }

      return send(method, path, options, attempt + 1);
    }

    const challenge = getCaptchaChallenge(response.status, error.body);
    const solution = challenge && (await onCaptcha?.(challenge));

    if (challenge && solution) {
      const headers = { ...options.headers, ...getCaptchaHeaders(challenge, solution) };

      return send(method, path, { ...options, headers }, attempt + 1);
    }

    throw error;
  };

  const createMethod = (method: Method) => {
    return <Result = void>(path: string, options: RequestOptions = {}) => send<Result>(method, path, options, 1);
  };

  return {
    get: createMethod('GET'),
    post: createMethod('POST'),
    put: createMethod('PUT'),
    patch: createMethod('PATCH'),
    delete: createMethod('DELETE'),
  };
};

export type Rest = ReturnType<typeof createRest>;
