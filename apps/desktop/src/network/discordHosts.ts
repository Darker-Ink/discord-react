import { UPLOAD_HOST } from '@discord/core';

/** Everything that Discord's own app talks to. */
const DOMAINS = ['discord.com', 'discord.gg', 'discord.media', 'discordapp.com', 'discordapp.net'];

/**
 * Each address for an upload only works from the page that asked Discord for it. Nothing else of Google's belongs to
 * Discord.
 */
const HOSTS = [UPLOAD_HOST];

const SCHEMES = ['https', 'wss'];

/** For Electron's filter, so that requests to other hosts never get here. */
export const DISCORD_ADDRESSES = [
  ...SCHEMES.flatMap((scheme) => {
    return DOMAINS.flatMap((domain) => [`${scheme}://${domain}/*`, `${scheme}://*.${domain}/*`]);
  }),
  ...HOSTS.map((host) => `https://${host}/*`),
];

export const isDiscordHost = (host: string) => {
  return HOSTS.includes(host) || DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
};
