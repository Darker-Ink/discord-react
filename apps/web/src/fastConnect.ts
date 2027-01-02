import { getOpenToken, limitConnections, openEarlyConnection, parseAccounts } from '@discord/core/start';
import { getClientProperties, launch } from '@/shared/lib/clientProperties';
import { currentEndpoints, currentServerId } from '@/shared/lib/server/currentServer';
import { tokenStorage } from '@/shared/lib/tokenStorage';

/**
 * Runs before the app has loaded, and connects to the gateway if someone is logged in. Keep what it imports small: the
 * build makes one file of its own from it, `build/fastConnect.ts`.
 */
const connect = async () => {
  window.start = { launch };

  const token = getOpenToken(parseAccounts(await tokenStorage.load(), currentServerId));

  if (token) {
    if (!currentServerId) {
      limitConnections();
    }

    window.start.connection = openEarlyConnection({
      gateway: currentEndpoints.gateway,
      token,
      properties: getClientProperties(),
    });
  }
};

// The app logs in by itself when this fails.
connect().catch((error: unknown) => console.warn("Couldn't connect early", error));
