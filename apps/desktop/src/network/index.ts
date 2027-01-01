import { DISCORD_ENDPOINTS } from '@discord/core';
import { session, type WebFrameMain } from 'electron';
import { APP_ORIGIN, isAppUrl } from '@desktop/appUrl';
import { DISCORD_ADDRESSES, isDiscordHost } from './discordHosts';

/** Where Discord's own page is. */
export const DISCORD_ORIGIN = new URL(DISCORD_ENDPOINTS.api).origin;

/** A page sends its origin with these only to other sites. */
const WITHOUT_ORIGIN = new Set(['GET', 'HEAD']);

interface Request {
  url: string;
  method: string;
  frame?: WebFrameMain | null;
}

/** Nothing for the embeds in the page: they'd be taken for Discord, and could use the user's account. */
const isFromApp = ({ url, frame }: Request) => {
  return Boolean(frame && !frame.parent && isAppUrl(frame.url)) && isDiscordHost(new URL(url).hostname);
};

const isSocket = ({ url }: Request) => url.startsWith('wss:');

const isSameOrigin = ({ url }: Request) => new URL(url).origin === DISCORD_ORIGIN;

/** Headers are the same in any case. */
const withoutHeaders = <Value>(headers: Record<string, Value>, names: string[]) => {
  return Object.fromEntries(Object.entries(headers).filter(([name]) => !names.includes(name.toLowerCase())));
};

/** Other sites only learn where the page is from, and not which one it is. */
const getReferrer = (request: Request) => {
  return isSameOrigin(request) ? DISCORD_ORIGIN + new URL(request.frame!.url).pathname : `${DISCORD_ORIGIN}/`;
};

/**
 * Discord's servers see the app as Discord's own page. Some of them refuse every other one, like the one for logging in
 * with a QR code. Only requests of the app's page to Discord are changed.
 */
export const presentAsDiscord = () => {
  const { webRequest } = session.defaultSession;
  const filter = { urls: DISCORD_ADDRESSES };

  webRequest.onBeforeSendHeaders(filter, (request, respond) => {
    if (!isFromApp(request)) {
      respond({});

      return;
    }

    const hasOrigin = 'Origin' in request.requestHeaders;
    const isHidden = isSameOrigin(request) && WITHOUT_ORIGIN.has(request.method);

    respond({
      requestHeaders: {
        ...withoutHeaders(request.requestHeaders, [
          'origin',
          'referer',
          ...(isSameOrigin(request) ? ['sec-fetch-site'] : []),
        ]),
        ...(hasOrigin && !isHidden && { Origin: DISCORD_ORIGIN }),
        ...(!isSocket(request) && { Referer: getReferrer(request) }),
        ...(isSameOrigin(request) && { 'Sec-Fetch-Site': 'same-origin' }),
      },
    });
  });

  // They allow Discord's page to read the answer, but it's the app's that asked.
  webRequest.onHeadersReceived(filter, (request, respond) => {
    if (!isFromApp(request)) {
      respond({});

      return;
    }

    respond({
      responseHeaders: {
        ...withoutHeaders(request.responseHeaders ?? {}, ['access-control-allow-origin']),
        'Access-Control-Allow-Origin': [APP_ORIGIN],
      },
    });
  });
};
