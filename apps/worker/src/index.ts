import type { Env } from './env';
import { getOldFile } from './oldFiles';
import { getInstaller, getUpdate } from './updates';

/**
 * Cloudflare answers with the web app's files by itself. This only runs for everything else: the app's own addresses,
 * files of older versions and the desktop app's updates. It changes nothing and remembers nothing about who asks.
 */
export default {
  fetch: (request: Request, env: Env): Promise<Response> => {
    const url = new URL(request.url);
    const [, folder] = url.pathname.split('/');

    switch (folder) {
      case 'assets':
        return getOldFile(url, env);

      case 'updates':
        return getUpdate(url, env);

      case 'download':
        return getInstaller(url, env);

      default:
        // Something like /channels/@me, which the app opens.
        return env.ASSETS.fetch(new URL('/', url));
    }
  },
};
