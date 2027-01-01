import { DiscordURL } from '@discord/core';

/** Articles of Discord's help center. */
export const ARTICLES = {
  integrations: '360045093012',
  webhooks: '228383668',
  following: '360028384531',
  twitch: '212112068',
  youtube: '215162978',
  permissionsLockout: '10952702911639',
};

export const WEBHOOK_DOCS = new URL('resources/webhook', DiscordURL.ApiDocs).href;
