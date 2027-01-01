import type { Manifest, SignedManifest } from '@discord/updates';
import { FOREVER, NEVER } from './caching';
import type { Env, StoredFile } from './env';

const SYSTEM = '(?:win32|darwin|linux)-(?:x64|arm64)';
const MANIFEST = new RegExp(`^/updates/[a-z]+/${SYSTEM}\\.json$`);
const FILE = /^\/updates\/(?:files\/[\da-f]{64}|installers\/[\da-f]{64}\/[\w.-]+)$/;
const DOWNLOAD = new RegExp(`^/download/(${SYSTEM})$`);

const DEFAULT_CHANNEL = 'canary';

const HEADERS = {
  'Content-Security-Policy': "default-src 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};

const notFound = () => new Response('Not found', { status: 404, headers: { ...HEADERS, 'Cache-Control': NEVER } });

const createResponse = (file: StoredFile, type: string, caching: string) => {
  const headers = { ...HEADERS, 'Content-Type': type, 'Content-Length': String(file.size), 'Cache-Control': caching };

  return new Response(file.body, { headers });
};

/** They're stored under the same paths. Everything else in the bucket stays private. */
export const getUpdate = async ({ pathname }: URL, env: Env): Promise<Response> => {
  const isManifest = MANIFEST.test(pathname);
  const file = isManifest || FILE.test(pathname) ? await env.BUCKET?.get(pathname.slice(1)) : null;

  if (!file) {
    return notFound();
  }

  return isManifest
    ? createResponse(file, 'application/json', NEVER)
    : createResponse(file, 'application/octet-stream', FOREVER);
};

/** Goes to the newest installer, for a link that stays the same. */
export const getInstaller = async (url: URL, env: Env): Promise<Response> => {
  const [, system] = DOWNLOAD.exec(url.pathname) ?? [];
  const channel = url.searchParams.get('channel') ?? DEFAULT_CHANNEL;
  const file = system && /^[a-z]+$/.test(channel) ? await env.BUCKET?.get(`updates/${channel}/${system}.json`) : null;

  if (!file) {
    return notFound();
  }

  const signed = JSON.parse(await file.text()) as SignedManifest;
  const { installer } = JSON.parse(signed.manifest) as Manifest;

  if (!installer) {
    return notFound();
  }

  const location = `/updates/installers/${installer.sha256}/${installer.name}`;

  return new Response(null, { status: 302, headers: { ...HEADERS, Location: location, 'Cache-Control': NEVER } });
};
