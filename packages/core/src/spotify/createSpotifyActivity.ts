import { ActivityFlags } from 'discord-api-types/v10';
import { ActivityType } from '@core/constants';
import type { Activity, SpotifyPlaying } from '@core/types';
import { getSpotifyPartyId } from './party';

const IMAGES = 'https://i.scdn.co/image/';
const LONGEST_NAME = 128;
const MAX_ARTISTS = 5;

const shorten = (name: string) => (name.length > LONGEST_NAME ? `${name.slice(0, LONGEST_NAME - 3)}...` : name);

/** What others see of the music. `partyId` is the one of who the user listens along with. */
export const createSpotifyActivity = (
  { track, startTime, context }: SpotifyPlaying,
  userId: string,
  partyId = getSpotifyPartyId(userId),
): Activity => {
  const { album, artists: allArtists } = track;
  const artists = allArtists.slice(0, MAX_ARTISTS);
  const imageId = album.imageUrl?.split(IMAGES)[1];

  const activity = {
    type: ActivityType.Listening,
    name: 'Spotify',
    details: shorten(track.name),

    // The names are separated by it, so they can't have any.
    state: artists.map(({ name }) => name.replaceAll(';', '')).join('; ') || undefined,

    timestamps: { start: startTime, end: startTime + track.duration },
    party: { id: partyId },

    assets: {
      ...(imageId && { large_image: `spotify:${imageId}` }),
      ...(album.type !== 'single' && { large_text: album.name }),
    },
  };

  if (track.isLocal) {
    return activity;
  }

  return {
    ...activity,
    sync_id: track.id,
    flags: ActivityFlags.Play | ActivityFlags.Sync,

    metadata: {
      context_uri: context?.uri,
      album_id: album.id,
      artist_ids: artists.map(({ id }) => id),
      type: track.type,
      button_urls: [],
    },
  };
};
