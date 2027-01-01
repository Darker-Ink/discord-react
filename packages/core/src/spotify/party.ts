import { ActivityType } from '@core/constants';
import type { Activity } from '@core/types';

const NAME = 'Spotify';
const PARTY_PREFIX = 'spotify:';

export const getSpotifyPartyId = (userId: string) => `${PARTY_PREFIX}${userId}`;

export const isSpotifyParty = (partyId: string | null | undefined) => partyId?.startsWith(PARTY_PREFIX) ?? false;

/** The id of the track is only missing for someone's own files. */
export const isSpotifyActivity = ({ type, name, party }: Activity) => {
  return type === ActivityType.Listening && name === NAME && isSpotifyParty(party?.id);
};

export const findSpotifyActivity = (activities: Activity[] | undefined) => {
  return activities?.find(({ party }) => isSpotifyParty(party?.id));
};
