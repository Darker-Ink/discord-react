/** Everything that Discord's own app talks to. */
const DOMAINS = ['discord.com', 'discord.gg', 'discord.media', 'discordapp.com', 'discordapp.net'];

const SCHEMES = ['https', 'wss'];

/** For Electron's filter, so that requests to other hosts never get here. */
export const DISCORD_ADDRESSES = SCHEMES.flatMap((scheme) =>
  DOMAINS.flatMap((domain) => [`${scheme}://${domain}/*`, `${scheme}://*.${domain}/*`]),
);

export const isDiscordHost = (host: string) => {
  return DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
};
