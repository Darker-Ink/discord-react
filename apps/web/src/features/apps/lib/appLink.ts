import { client } from '@/shared/lib/client';
import { DIRECT_MESSAGES, getOpenGuildId } from '@/shared/lib/routes';
import type { AppRequest } from './types';

const DISCORD_HOST = /^((www|canary|ptb)\.)?discord(app)?\.com$/;
const AUTHORIZE_PATH = /^(\/api)?\/oauth2\/authorize/;

const toUrl = (link: string) => (URL.canParse(link) ? new URL(link) : null);

export const isDiscordAddress = ({ host }: URL) => DISCORD_HOST.test(host) || host === window.location.host;

const toPermissions = (value: string | undefined) => (/^\d+$/.test(value ?? '') ? value : undefined);

/** What the link that adds an app asks for. Null for other links. */
export const readAppLink = (link: string): AppRequest | null => {
  const url = toUrl(link);

  if (!url || !isDiscordAddress(url) || !AUTHORIZE_PATH.test(url.pathname)) {
    return null;
  }

  const get = (name: string) => url.searchParams.get(name) ?? undefined;

  const channelId = get('channel_id');
  const channel = client.stores.channels.getState().channels[channelId ?? ''];
  const guildId = get('guild_id') ?? channel?.guild_id ?? getOpenGuildId();
  const integrationType = get('integration_type');

  return {
    clientId: get('client_id') ?? '',
    scopes: get('scope')?.split(' ').filter(Boolean),
    responseType: get('response_type'),
    redirectUri: get('redirect_uri'),
    state: get('state'),
    nonce: get('nonce'),
    codeChallenge: get('code_challenge'),
    codeChallengeMethod: get('code_challenge_method'),
    integrationType: integrationType === undefined ? undefined : Number(integrationType),
    permissions: toPermissions(get('permissions')),
    guildId: guildId === DIRECT_MESSAGES ? undefined : guildId,
    channelId,
    isGuildFixed: get('disable_guild_select') === 'true',
    prompt: get('prompt'),
  };
};

/** Discord's own pages that the user is sent to are shown as windows here. */
export const readNextPage = (location: string) => {
  const url = toUrl(location);

  if (!url || !isDiscordAddress(url)) {
    return null;
  }

  if (url.pathname.startsWith('/oauth2/error')) {
    return {
      name: 'error',
      message: url.searchParams.get('error_description') ?? url.searchParams.get('error'),
    } as const;
  }

  return url.pathname === '/oauth2/authorized' ? ({ name: 'authorized' } as const) : null;
};
