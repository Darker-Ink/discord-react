import { getStreamKey } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';

/** The screens that the user watches in a call. When it's only the large one, it has a button of its own. */
export const useWatchedStreams = (channelId: string) => {
  const ownId = useCurrentUser()?.id;
  const focusedId = useClientStore('callParticipants', ({ calls }) => calls[channelId]?.focusedId);

  const watched = useClientStore('streams', ({ streams }) => {
    return Object.values(streams).filter((stream) => stream.channelId === channelId && stream.ownerId !== ownId);
  });

  return watched.length === 1 && getStreamKey(watched[0]) === focusedId ? [] : watched;
};
