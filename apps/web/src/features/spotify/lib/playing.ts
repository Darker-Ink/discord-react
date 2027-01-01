import { SpotifyPremiumError, type Activity } from '@discord/core';
import { openConnections } from '@/features/recent-activity';
import { client } from '@/shared/lib/client';
import { premiumModal } from './premiumModal';

const hasAccount = () => Object.keys(client.stores.spotify.getState().accounts).length > 0;

/** When Spotify doesn't play it, the button just stops waiting. */
export const playOnSpotify = async (userId: string, activity: Activity) => {
  if (!hasAccount()) {
    openConnections();

    return;
  }

  await client.spotify.play(userId, activity).catch(() => undefined);
};

export const listenAlong = async (userId: string, activity: Activity) => {
  if (!hasAccount()) {
    openConnections();

    return;
  }

  try {
    await client.spotify.listenAlong(userId, activity);
  } catch (error) {
    if (error instanceof SpotifyPremiumError) {
      void premiumModal.open({});
    }
  }
};
