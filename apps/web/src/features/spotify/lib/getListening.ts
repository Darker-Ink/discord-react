import type { Activity } from '@discord/core';

export interface SpotifyViewer {
  userId: string | undefined;
  hasAccount: boolean;

  /** Spotify is open somewhere, or on this computer. */
  canPlay: boolean;

  trackId: string | null | undefined;
  partyId: string | null | undefined;

  /** Who they listen along with. */
  hostId: string | undefined;
}

/** What the user can do with someone's music. */
export const getListening = (
  viewer: SpotifyViewer,
  userId: string,
  { sync_id: trackId, party }: Pick<Activity, 'sync_id' | 'party'>,
) => {
  const isSelf = userId === viewer.userId;
  const isUnavailable = viewer.hasAccount && !viewer.canPlay;
  const isSameTrack = Boolean(trackId) && trackId === viewer.trackId;
  const isAlong = viewer.hostId === userId || (Boolean(party?.id) && party?.id === viewer.partyId);

  return {
    isSelf,
    isUnavailable,
    isSameTrack,
    isAlong,
    canPlay: !isSelf && !isUnavailable && !isSameTrack,
    canListenAlong: !isSelf && !isUnavailable && !isAlong,
  };
};

export type Listening = ReturnType<typeof getListening>;
