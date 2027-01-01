import { findSpotifyActivity, getActiveSpotifyDevice, getSpotifyPlaying } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import type { SpotifyViewer } from '@/features/spotify/lib/getListening';

/** What the user has of Spotify, and what they do there. */
export const useSpotifyViewer = (): SpotifyViewer => {
  const userId = useCurrentUser()?.id;
  const activity = useClientStore('ownPresence', ({ activities }) => findSpotifyActivity(activities));
  const hasAccount = useClientStore('spotify', ({ accounts }) => Object.keys(accounts).length > 0);
  const canPlay = useClientStore('spotify', (state) => state.isInstalled || getActiveSpotifyDevice(state) !== null);
  const playingId = useClientStore('spotify', (state) => getSpotifyPlaying(state)?.track.id);
  const lastTrackId = useClientStore('spotify', (state) => state.lastTrackId);
  const hostId = useClientStore('spotify', ({ host }) => host?.userId);
  const trackId = playingId ?? activity?.sync_id ?? lastTrackId;
  const partyId = activity?.party?.id;

  return useMemo(
    () => ({ userId, hasAccount, canPlay, trackId, hostId, partyId }),
    [userId, hasAccount, canPlay, trackId, hostId, partyId],
  );
};
