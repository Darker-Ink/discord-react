import { DISCORD_ENDPOINTS } from '@discord/core';

const { api, cdn, mediaProxy } = DISCORD_ENDPOINTS;

const HCAPTCHA = ['https://hcaptcha.com', 'https://*.hcaptcha.com'];

/** The second one has the proxies for images and videos from other sites. */
const DISCORD_MEDIA = [cdn, mediaProxy, 'https://*.discordapp.net'];

/** Pictures in activities, which Discord doesn't proxy. */
const ACTIVITY_IMAGES = ['https://i.scdn.co', 'https://i.ytimg.com', 'https://static-cdn.jtvnw.net'];

/** The user's own account, for what they listen to. */
const SPOTIFY = ['https://api.spotify.com', 'wss://dealer.spotify.com'];

const DIRECTIVES: Record<string, string[]> = {
  'default-src': ["'none'"],

  // The Rive animations need WebAssembly. Plugins are loaded from a blob.
  'script-src': ["'self'", "'wasm-unsafe-eval'", 'blob:', ...HCAPTCHA],

  'style-src': ["'self'", "'unsafe-inline'", ...HCAPTCHA],
  'font-src': ["'self'", 'data:'],
  'img-src': ["'self'", 'data:', 'blob:', new URL(api).origin, ...DISCORD_MEDIA, ...ACTIVITY_IMAGES],
  'media-src': ["'self'", 'data:', 'blob:', ...DISCORD_MEDIA],

  // The gateway moves to another subdomain when a session resumes. Files are uploaded to Google's servers.
  'connect-src': [
    "'self'",
    'data:',
    'blob:',
    new URL(api).origin,
    'wss://*.discord.gg',
    'https://discord-attachments-uploads-prd.storage.googleapis.com',
    ...SPOTIFY,
    ...DISCORD_MEDIA,
    ...HCAPTCHA,
  ],

  // Embeds can be from any site.
  'frame-src': ['https:'],

  'base-uri': ["'none'"],
  'form-action': ["'none'"],
  'frame-ancestors': ["'none'"],
};

export const CONTENT_SECURITY_POLICY = Object.entries(DIRECTIVES)
  .map(([name, sources]) => [name, ...sources].join(' '))
  .join('; ');
