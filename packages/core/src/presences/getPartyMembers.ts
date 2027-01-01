import type { OwnPresenceState } from '@core/stores/ownPresence';
import type { PresencesState } from '@core/stores/presences';
import { isInParty } from './isInParty';

/** Everyone who's in the same party of a game or a song, the user too. */
export const getPartyMembers = (
  partyId: string,
  userId: string,
  { presences }: Pick<PresencesState, 'presences'>,
  { activities: ownActivities }: Pick<OwnPresenceState, 'activities'>,
) => {
  const members = Object.values(presences)
    .filter(({ user, activities }) => user.id !== userId && isInParty(activities, partyId))
    .map(({ user }) => user.id);

  return isInParty(ownActivities, partyId) ? [userId, ...members] : members;
};
