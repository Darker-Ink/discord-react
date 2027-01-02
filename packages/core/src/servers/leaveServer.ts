import { API_VERSION } from '@core/constants';
import { DISCORD_ENDPOINTS } from '@core/endpoints';
import type { Server } from './server';

/** Where a server that isn't used now ends a login. */
export const getLogoutAddress = (server: Server | null) => {
  return `${(server?.endpoints ?? DISCORD_ENDPOINTS).api}/v${API_VERSION}/auth/logout`;
};

/** Ends a login on a server that isn't used now. The token has to be from that server. */
export const leaveServer = async (server: Server | null, token: string) => {
  await fetch(getLogoutAddress(server), {
    method: 'POST',
    headers: { Authorization: token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: null, voip_provider: null }),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  }).catch(() => undefined);
};
