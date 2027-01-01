import { client } from '@/shared/lib/client';
import { getChannel } from '@/shared/lib/guildData';
import type { LinkEntry } from './types';

const DISCORD_HOST = /^((canary|ptb)\.)?(discord|discordapp)\.com$/;
const INVITE_LINK = /^(discord\.gg|((canary|ptb)\.)?(discord|discordapp)\.com\/invite)\/[\w-]+\/?$/;
const MESSAGE_PATH = /^\/channels\/(?:\d+|@me)\/(\d+)\/(?:threads\/(\d+)\/)?\d+\/?$/;

/** Parts of the app that a link can lead to. */
const APP_PATH = /^\/channels(\/|$)/;

const canOpen = (channelId: string) => {
  const channel = getChannel(channelId);

  return channel !== undefined && client.permissions.canView(channel);
};

const parseAddress = (text: string) => {
  const address = /^https?:\/\//.test(text) ? text : `https://${text}`;

  return URL.canParse(address) ? new URL(address) : null;
};

/** Tells what a link to somewhere in Discord leads to. `url` is the path in the app. */
export const readLink = (text: string): LinkEntry | undefined => {
  const address = parseAddress(text);

  if (address && INVITE_LINK.test(address.host + address.pathname)) {
    return { kind: 'invite', url: address.href };
  }

  const isDiscord = address !== null && (DISCORD_HOST.test(address.hostname) || address.host === location.host);

  if (!isDiscord || !APP_PATH.test(address.pathname)) {
    return undefined;
  }

  const [, channelId, threadId] = address.pathname.match(MESSAGE_PATH) ?? [];

  if (!channelId) {
    return { kind: 'other', url: address.pathname };
  }

  return { kind: canOpen(threadId ?? channelId) ? 'message' : 'noAccess', url: address.pathname };
};
