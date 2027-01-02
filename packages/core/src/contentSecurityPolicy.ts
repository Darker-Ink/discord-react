import { DISCORD_ENDPOINTS } from './endpoints';

const { api, cdn, mediaProxy } = DISCORD_ENDPOINTS;

/** Google's server where files for messages go. Discord hands out an address on it for each one. */
export const UPLOAD_HOST = 'discord-attachments-uploads-prd.storage.googleapis.com';

const HCAPTCHA = ['https://hcaptcha.com', 'https://*.hcaptcha.com'];

/** The second one has the proxies for images and videos from other sites. */
const DISCORD_MEDIA = [cdn, mediaProxy, 'https://*.discordapp.net'];

/** Pictures in activities, which Discord doesn't proxy. */
const ACTIVITY_IMAGES = ['https://i.scdn.co', 'https://i.ytimg.com', 'https://static-cdn.jtvnw.net'];

/** GIFs in the picker. */
const GIFS = [
  'https://media.tenor.co',
  'https://media.tenor.com',
  'https://c.tenor.com',
  'https://*.giphy.com',
  'https://static.klipy.com',
];

/** The user's own account, for what they listen to. */
const SPOTIFY = ['https://api.spotify.com', 'wss://dealer.spotify.com'];

const DIRECTIVES: Record<string, string[]> = {
  'default-src': ["'none'"],

  // The Rive animations need WebAssembly. Plugins are loaded from a blob.
  'script-src': ["'self'", "'wasm-unsafe-eval'", 'blob:', ...HCAPTCHA],

  'style-src': ["'self'", "'unsafe-inline'", ...HCAPTCHA],
  'font-src': ["'self'", 'data:'],
  'img-src': ["'self'", 'data:', 'blob:', new URL(api).origin, ...DISCORD_MEDIA, ...ACTIVITY_IMAGES, ...GIFS],
  'media-src': ["'self'", 'data:', 'blob:', ...DISCORD_MEDIA, ...GIFS],

  'connect-src': [
    "'self'",
    'data:',
    'blob:',
    new URL(api).origin,
    // The gateway moves to another subdomain when a session resumes.
    'wss://*.discord.gg',

    // Voice servers, which use many ports.
    'wss://*.discord.media:*',

    `https://${UPLOAD_HOST}`,
    ...SPOTIFY,
    ...DISCORD_MEDIA,

    // One that's picked for an avatar is downloaded first.
    ...GIFS,
    ...HCAPTCHA,
  ],

  // Embeds can be from any site.
  'frame-src': ['https:'],

  'base-uri': ["'none'"],
  'form-action': ["'none'"],
  'frame-ancestors': ["'none'"],
};

const LOCAL = ['http://localhost:*', 'http://127.0.0.1:*'];

/** For other servers than Discord, which can be anywhere. */
const OTHER_SERVERS: Record<string, string[]> = {
  'img-src': ['https:', ...LOCAL],
  'media-src': ['https:', ...LOCAL],
  'connect-src': ['https:', 'wss:', ...LOCAL, 'ws://localhost:*', 'ws://127.0.0.1:*'],
};

/** The page adds this one by itself while it's used with Discord, see `limitConnections`. */
export const getDiscordPolicy = () => {
  return Object.keys(OTHER_SERVERS)
    .map((name) => [name, ...DIRECTIVES[name]!].join(' '))
    .join('; ');
};

/**
 * Everything that the client may load and connect to, for the website and the desktop app. Scripts inside of the page
 * only run with their hash, like `sha256-…`.
 */
export const getContentSecurityPolicy = (scriptHashes: string[] = []) => {
  const inPage = scriptHashes.map((hash) => `'${hash}'`);

  return Object.entries(DIRECTIVES)
    .map(([name, sources]) => {
      return [name, ...sources, ...(OTHER_SERVERS[name] ?? []), ...(name === 'script-src' ? inPage : [])].join(' ');
    })
    .join('; ');
};
