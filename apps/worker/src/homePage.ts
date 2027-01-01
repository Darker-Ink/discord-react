import type { Env } from './env';

/** It's stored as `home.html`, and shown at `/`. */
export const getHomePage = (url: URL, env: Env): Promise<Response> | Response => {
  return url.pathname === '/'
    ? env.ASSETS.fetch(new URL('/home', url))
    : Response.redirect(new URL('/', url).href, 301);
};
