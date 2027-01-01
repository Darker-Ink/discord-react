import { getContentSecurityPolicy } from '@discord/core';
import { app, net, protocol } from 'electron';
import { extname, join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { APP_HOST, OLD_APP_HOST } from './identity';
import { findWebFile } from './updates/webPart';

const SCHEME = 'app';
const BLANK_PATH = '/blank';
const CONTENT_SECURITY_POLICY = getContentSecurityPolicy();

export const APP_URL = `${SCHEME}://${APP_HOST}/`;

/** An empty page at each address, to read and write what's stored there. See `moveOldStorage`. */
export const BLANK_URLS = {
  old: `${SCHEME}://${OLD_APP_HOST}${BLANK_PATH}`,
  current: `${SCHEME}://${APP_HOST}${BLANK_PATH}`,
};

/** What came with the app. Released ones have none, and download theirs. */
export const BUNDLED_WEB_PART = app.isPackaged
  ? join(process.resourcesPath, 'web')
  : join(import.meta.dirname, '../../web/dist');

const createBlankPage = () => new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } });

const notFound = () => new Response('Not found', { status: 404 });

/** Null when the URL points outside the web folder. */
const resolveFile = (url: URL): string | null => {
  const path = decodeURIComponent(url.pathname).slice(1);

  // Client-side routes have no extension.
  const name = extname(path) === '' ? 'index.html' : path;
  const downloaded = findWebFile(name);

  if (downloaded !== null) {
    return downloaded ?? null;
  }

  const file = join(BUNDLED_WEB_PART, name);

  if (!file.startsWith(BUNDLED_WEB_PART + sep)) {
    return null;
  }

  return file;
};

const createResponse = async (file: string) => {
  const response = await net.fetch(pathToFileURL(file).href);
  const headers = new Headers(response.headers);

  headers.set('Content-Security-Policy', CONTENT_SECURITY_POLICY);

  return new Response(response.body, { status: response.status, headers });
};

const handleRequest = async (request: Request): Promise<Response> => {
  try {
    const url = new URL(request.url);

    if (url.pathname === BLANK_PATH) {
      return createBlankPage();
    }

    const file = url.host === APP_HOST ? resolveFile(url) : null;

    return file ? await createResponse(file) : notFound();
  } catch {
    // Malformed URLs and missing files both throw.
    return notFound();
  }
};

/** Call this before the app is ready. */
export const registerAppScheme = () => {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: SCHEME,
      privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true },
    },
  ]);
};

export const serveApp = () => {
  protocol.handle(SCHEME, handleRequest);
};
