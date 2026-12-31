import type { Instance } from './types';

export const PREFERRED_API_VERSION = 9;

export const DISCORD_CANARY: Instance = {
  id: 'discord-canary',
  name: 'Discord Canary',
  software: { name: 'discord' },
  endpoints: {
    api: 'https://canary.discord.com/api',
    gateway: 'wss://gateway.discord.gg',
    cdn: 'https://cdn.discordapp.com',
    web: 'https://canary.discord.com',
    mediaProxy: 'https://media.discordapp.net',
    remoteAuth: 'wss://remote-auth-gateway.discord.gg',
  },
  apiVersion: PREFERRED_API_VERSION,
};

export const MOONCORD_LOCAL: Instance = {
  id: 'mooncord-local',
  name: 'Mooncord (local)',
  software: { name: 'mooncord' },
  endpoints: {
    api: 'http://api.localhost',
    gateway: 'ws://gateway.localhost',
    cdn: 'http://cdn.localhost',
    web: 'http://client.localhost',
    mediaProxy: 'http://media.localhost',
    remoteAuth: 'ws://remote-auth-gateway.localhost',
  },
  apiVersion: PREFERRED_API_VERSION,
};

/** Always available, next to the instances the user added. */
export const INSTANCE_PRESETS: readonly Instance[] = [MOONCORD_LOCAL, DISCORD_CANARY];

export const DEFAULT_INSTANCE = MOONCORD_LOCAL;
