import { setTimeout } from 'node:timers/promises';

export const BUCKET = 'inkcord-assets';

/** Cloudflare takes 1200 requests in 5 minutes. */
const PAUSE = 260;

const RETRY_DELAYS = [1000, 5000, 20_000];

const { CLOUDFLARE_ACCOUNT_ID: accountId, CLOUDFLARE_API_TOKEN: token } = process.env;
const address = process.env.CLOUDFLARE_API_BASE_URL ?? 'https://api.cloudflare.com/client/v4';

class CloudflareError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(`${status} ${message.slice(0, 300)}`);
    this.status = status;
  }
}

/** Something else than a no: R2 is down or busy, or the connection broke. */
export const isTemporary = (error: unknown) => {
  return !(error instanceof CloudflareError) || error.status === 429 || error.status >= 500;
};

let nextAt = 0;

const waitForTurn = async () => {
  const delay = nextAt - Date.now();

  nextAt = Math.max(nextAt, Date.now()) + PAUSE;
  await setTimeout(Math.max(delay, 0));
};

const send = async (method: string, route: string, body?: BodyInit, type = 'application/json') => {
  await waitForTurn();

  const response = await fetch(`${address}/accounts/${accountId}/r2/buckets${route}`, {
    method,
    body,
    headers: { Authorization: `Bearer ${token}`, ...(body !== undefined && { 'Content-Type': type }) },
  });

  if (!response.ok) {
    throw new CloudflareError(response.status, await response.text());
  }

  return response;
};

const request = async (...options: Parameters<typeof send>) => {
  for (const delay of RETRY_DELAYS) {
    try {
      return await send(...options);
    } catch (error) {
      if (!isTemporary(error)) {
        throw error;
      }

      await setTimeout(delay);
    }
  }

  return send(...options);
};

/** Null when it isn't there. */
const ignoreMissing = (error: unknown) => {
  if (error instanceof CloudflareError && error.status === 404) {
    return null;
  }

  throw error;
};

const getRoute = (key: string) => `/${BUCKET}/objects/${key.split('/').map(encodeURIComponent).join('/')}`;

export const getObject = (key: string) => request('GET', getRoute(key)).catch(ignoreMissing);

export const putObject = async (key: string, content: Uint8Array | string) => {
  const body = typeof content === 'string' ? content : new Uint8Array(content);

  await request('PUT', getRoute(key), body, 'application/octet-stream');
};

export const deleteObject = async (key: string) => {
  await request('DELETE', getRoute(key)).catch(ignoreMissing);
};

/** Makes the bucket the first time, which deletes what's in `prefix` after this many days from then on. */
export const prepareBucket = async (prefix: string, days: number) => {
  const found = await request('GET', `/${BUCKET}`).catch(ignoreMissing);

  if (!found) {
    await request('POST', '', JSON.stringify({ name: BUCKET }));
  }

  const rule = {
    id: 'Delete files of old versions',
    enabled: true,
    conditions: { prefix },
    deleteObjectsTransition: { condition: { type: 'Age', maxAge: days * 24 * 60 * 60 } },
  };

  await request('PUT', `/${BUCKET}/lifecycle`, JSON.stringify({ rules: [rule] }));
};
