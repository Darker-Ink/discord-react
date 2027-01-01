import type { ActionContext } from '@core/actions/context';
import { SECOND } from '@core/constants';
import { getActiveSpotifyDevice, type SpotifyState } from '@core/stores/spotify';
import type { SpotifyDevice } from '@core/types';

interface FoundDevice {
  accountId: string;
  device: SpotifyDevice;
}

const START_TIMEOUT = 30 * SECOND;

/** Where Spotify is open on a computer. */
const getComputers = ({ accounts }: SpotifyState) => {
  return Object.entries(accounts).flatMap(([accountId, { isConnected, devices }]) => {
    const device = devices.find(({ type, is_restricted: isRestricted }) => type === 'Computer' && !isRestricted);

    return isConnected && device ? [{ accountId, device }] : [];
  });
};

/** The device to play something on. Opens Spotify when it isn't open anywhere, if it's installed. */
export const findDevice = async ({ stores, openSpotify }: ActionContext) => {
  const state = stores.spotify.getState();
  const found: FoundDevice | undefined = getActiveSpotifyDevice(state) ?? getComputers(state)[0];

  if (found) {
    return found;
  }

  if (!openSpotify || !state.isInstalled) {
    throw new Error("Spotify isn't open anywhere");
  }

  return new Promise<FoundDevice>((resolve, reject) => {
    const finish = () => {
      clearTimeout(timer);
      unsubscribe();
    };

    const timer = setTimeout(() => {
      finish();
      reject(new Error("Spotify didn't open in time"));
    }, START_TIMEOUT);

    const unsubscribe = stores.spotify.subscribe((next) => {
      const computer = getComputers(next)[0];

      if (computer) {
        finish();
        resolve(computer);
      }
    });

    openSpotify();
  });
};
