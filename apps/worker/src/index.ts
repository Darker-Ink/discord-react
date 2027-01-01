import { OLD_HOST } from './addresses';
import type { Env } from './env';
import { getHomePage } from './homePage';
import { getMovedPage } from './movedPage';
import { getOldFile } from './oldFiles';
import { getInstaller, getUpdate } from './updates';

/**
 * Cloudflare answers with the web app's files by itself. This only runs for everything else: the home page, the app's own
 * addresses, files of older versions and the desktop app's updates. It changes nothing and remembers nothing about who asks.
 */
export default {
  fetch: async (request: Request, env: Env): Promise<Response> => {
    const url = new URL(request.url);
    const [, folder] = url.pathname.split('/');

    if (folder === 'updates') {
      return getUpdate(url, env);
    }

    if (folder === 'download') {
      return getInstaller(url, env);
    }

    if (url.hostname === OLD_HOST) {
      return getMovedPage();
    }

    if (folder === '' || folder === 'home') {
      return getHomePage(url, env);
    }

    if (folder === 'assets') {
      return getOldFile(url, env);
    }

    // Something like /channels/@me, which the app opens.
    return env.ASSETS.fetch(new URL('/', url));
  },
};
