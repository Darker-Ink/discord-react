import { findSpotifyActivity, getPartyMembers, isBlockedOrIgnored, isFriend, type User } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

const NOBODY: string[] = [];

/** Everyone who listens to the same as the user, whoever started it first and then friends. */
export const useListeningParty = () => {
  const ownId = useCurrentUser()?.id ?? '';
  const host = useClientStore('spotify', (state) => state.host);
  const ownPartyId = useClientStore('ownPresence', ({ activities }) => findSpotifyActivity(activities)?.party?.id);
  const partyId = host?.partyId ?? ownPartyId;
  const hostId = host?.userId ?? ownId;

  const memberIds = useClientStore('presences', (presences) => {
    return partyId ? getPartyMembers(partyId, ownId, presences, client.stores.ownPresence.getState()) : NOBODY;
  });

  const friendIds = useClientStore('relationships', (state) => memberIds.filter((id) => isFriend(state, id)));
  const hiddenIds = useClientStore('relationships', (state) => memberIds.filter((id) => isBlockedOrIgnored(state, id)));
  const users = useClientStore('users', (state) => memberIds.map((id) => state.users[id]));

  const getRank = ({ id }: User) => {
    if (id === hostId) {
      return 0;
    }

    return friendIds.includes(id) ? 1 : 2;
  };

  const people = users
    .filter((user) => user !== undefined && !hiddenIds.includes(user.id))
    .toSorted((a, b) => getRank(a) - getRank(b));

  return { hostId, isHost: hostId === ownId, people };
};
