import { encodeProperties, type ClientProperties } from '@core/clientProperties';
import { toBase64Json } from '@core/lib';

type QueryValue = string | number | boolean | null | undefined;

/** Lists are sent as the same name with each value. What's null or undefined is left out. */
export type Query = Record<string, QueryValue | readonly QueryValue[]>;

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  query?: Query;

  /** Sent as JSON, or as it is when it's a form with files. */
  body?: unknown;

  headers?: Record<string, string>;

  /** Shown in the server's audit log. */
  reason?: string;

  /** Where in the app it comes from, like `{ location: 'Add Friend' }`. */
  context?: Record<string, unknown>;

  /** For requests before there's an account, like the login. */
  withoutToken?: boolean;

  /**
   * How often it's sent again when the connection or Discord's servers fail. 3 for GET, and none for the others because
   * they may have worked already.
   */
  retries?: number;

  /**
   * Waits when it runs into a rate limit and is sent again by itself, if the limit ends soon. GET does that, and the
   * others should when they happen in the background. Without it the request fails, so forms can say it. Trying again
   * waits for the end of the limit.
   */
  waitsForRateLimits?: boolean;

  /** Goes on when the page closes. Browsers only allow that for small bodies. */
  keepalive?: boolean;

  signal?: AbortSignal;
}

export const toSearch = (query: Query = {}) => {
  const search = new URLSearchParams();

  for (const [name, values] of Object.entries(query)) {
    for (const value of [values].flat()) {
      if (value !== undefined && value !== null) {
        search.append(name, String(value));
      }
    }
  }

  return search.size > 0 ? `?${search}` : '';
};

const isForm = (body: unknown) => body instanceof FormData;

export const encodeBody = (body: unknown) => {
  return body === undefined || isForm(body) ? (body as FormData | undefined) : JSON.stringify(body);
};

export const createHeaders = (
  properties: ClientProperties,
  locale: string,
  { body, reason, context, headers }: RequestOptions,
) => ({
  'X-Super-Properties': encodeProperties(properties),
  'X-Discord-Locale': locale,
  'X-Discord-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone,

  // The web client always sends this one.
  'X-Debug-Options': 'bugReporterEnabled',

  // Forms get theirs from `fetch`, it has the boundary in it.
  ...(body !== undefined && !isForm(body) && { 'Content-Type': 'application/json' }),

  ...(reason && { 'X-Audit-Log-Reason': encodeURIComponent(reason) }),
  ...(context && { 'X-Context-Properties': toBase64Json(context) }),
  ...headers,
});

export const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();

  try {
    return text === '' ? undefined : JSON.parse(text);
  } catch {
    // Proxies in front of Discord answer with HTML.
    return undefined;
  }
};
