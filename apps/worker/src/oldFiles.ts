import { getKey, isCompressed } from './oldFileKey';
import { FOREVER, NEVER } from './caching';
import type { Env } from './env';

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

/** The security headers that `_headers` gives the page. */
const copyHeaders = async (url: URL, env: Env) => {
  const page = await env.ASSETS.fetch(new URL('/', url));
  const headers = new Headers(page.headers);

  headers.delete('ETag');
  headers.delete('CF-Cache-Status');

  return headers;
};

/** A file of an older version, for a page that was opened before the newest one. */
export const getOldFile = async (url: URL, env: Env): Promise<Response> => {
  const path = url.pathname.slice(1);
  const headers = await copyHeaders(url, env);
  const file = await env.BUCKET?.get(getKey(path));

  if (!file) {
    headers.set('Content-Type', 'text/plain; charset=utf-8');
    headers.set('Cache-Control', NEVER);

    return new Response('Not found', { status: 404, headers });
  }

  headers.set('Content-Type', TYPES[path.split('.').at(-1) ?? ''] ?? 'application/octet-stream');
  headers.set('Cache-Control', FOREVER);

  if (!isCompressed(path)) {
    return new Response(file.body, { headers });
  }

  headers.set('Content-Encoding', 'gzip');

  const init: WorkerResponseInit = { headers, encodeBody: 'manual' };

  return new Response(file.body, init);
};
