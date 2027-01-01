import { getKey, isCompressed } from './bucket';

interface Env {
  ASSETS: { fetch: (request: Request | URL) => Promise<Response> };

  /** Missing until R2 is set up. */
  OLD_FILES?: { get: (key: string) => Promise<{ body: ReadableStream } | null> };
}

/** Cloudflare's own addition, for bodies that are compressed already. */
type WorkerResponseInit = ResponseInit & { encodeBody?: 'manual' };

const TYPES: Record<string, string> = {
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mp3: 'audio/mpeg',
  png: 'image/png',
  svg: 'image/svg+xml',
  ttf: 'font/ttf',
  wasm: 'application/wasm',
  webm: 'video/webm',
  webp: 'image/webp',
  woff: 'font/woff',
  woff2: 'font/woff2',
};

const ONE_YEAR = 'public, max-age=31536000, immutable';

/** The security headers that `_headers` gives the page. */
const copyHeaders = async (request: Request, env: Env) => {
  const page = await env.ASSETS.fetch(new URL('/', request.url));
  const headers = new Headers(page.headers);

  headers.delete('ETag');
  headers.delete('CF-Cache-Status');

  return headers;
};

const getOldFile = async (path: string, request: Request, env: Env): Promise<Response> => {
  const headers = await copyHeaders(request, env);
  const file = await env.OLD_FILES?.get(getKey(path));

  if (!file) {
    headers.set('Content-Type', 'text/plain; charset=utf-8');
    headers.set('Cache-Control', 'no-store');

    return new Response('Not found', { status: 404, headers });
  }

  headers.set('Content-Type', TYPES[path.split('.').at(-1) ?? ''] ?? 'application/octet-stream');
  headers.set('Cache-Control', ONE_YEAR);

  if (!isCompressed(path)) {
    return new Response(file.body, { headers });
  }

  headers.set('Content-Encoding', 'gzip');

  const init: WorkerResponseInit = { headers, encodeBody: 'manual' };

  return new Response(file.body, init);
};

/**
 * Only runs for files that the newest version doesn't have. Cloudflare answers everything else by itself, the page for
 * any address in the app included.
 */
export default {
  fetch: async (request: Request, env: Env): Promise<Response> => {
    const path = new URL(request.url).pathname.slice(1);

    return path.startsWith('assets/') ? getOldFile(path, request, env) : env.ASSETS.fetch(request);
  },
};
