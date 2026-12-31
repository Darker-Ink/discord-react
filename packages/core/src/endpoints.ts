/** No trailing slashes. */
export interface Endpoints {
  /** Without the version. */
  api: string;

  gateway: string;
  cdn: string;
  mediaProxy: string;
  remoteAuth: string;
}

export const DISCORD_ENDPOINTS: Endpoints = {
  api: 'https://canary.discord.com/api',
  gateway: 'wss://gateway.discord.gg',
  cdn: 'https://cdn.discordapp.com',
  mediaProxy: 'https://media.discordapp.net',
  remoteAuth: 'wss://remote-auth-gateway.discord.gg',
};
