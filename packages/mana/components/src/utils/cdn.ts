/** Where images come from. Imports of these see the new values after `setCDNEndpoints`. */
export let CDN_URL = 'https://cdn.discordapp.com';
export let MEDIA_PROXY_URL = 'https://media.discordapp.net';

/** For test servers. Call it before anything renders. */
export const setCDNEndpoints = (cdn: string, mediaProxy: string) => {
  CDN_URL = cdn;
  MEDIA_PROXY_URL = mediaProxy;
};
