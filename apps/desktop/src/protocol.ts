import { app, net, protocol } from 'electron';
import { extname, join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { APP_HOST } from './identity';

const SCHEME = 'app';

export const APP_URL = `${SCHEME}://${APP_HOST}/`;

/** The built web app: next to the executable when packaged, in its own folder otherwise. */
const webRoot = app.isPackaged ? join(process.resourcesPath, 'web') : join(import.meta.dirname, '../../web/dist');

const notFound = () => new Response('Not found', { status: 404 });

/** The file behind an app:// URL, or null when it points outside the web folder. */
const resolveFile = (url: URL): string | null => {
  const file = join(webRoot, decodeURIComponent(url.pathname));

  if (file !== webRoot && !file.startsWith(webRoot + sep)) {
    return null;
  }

  // Client-side routes have no extension.
  return extname(file) === '' ? join(webRoot, 'index.html') : file;
};

const handleRequest = async (request: Request): Promise<Response> => {
  try {
    const url = new URL(request.url);
    const file = url.host === APP_HOST ? resolveFile(url) : null;

    return file ? await net.fetch(pathToFileURL(file).href) : notFound();
  } catch {
    // Malformed URLs and missing files both throw.
    return notFound();
  }
};

/** Has to run before the app is ready. */
export const registerAppScheme = () => {
  protocol.registerSchemesAsPrivileged([
    { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
  ]);
};

export const serveApp = () => {
  protocol.handle(SCHEME, handleRequest);
};
