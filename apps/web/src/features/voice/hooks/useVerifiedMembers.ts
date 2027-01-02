import type { Channel, RtcConnectionsState } from '@discord/core';
import { hasKeyConflict } from '@/features/voice/lib/verification/keyConflict';
import { useVerifiedKeys } from '@/features/voice/lib/verification/verifiedMembers';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useIsEncrypted } from './useIsEncrypted';

/** Whether the user compared codes with everyone that `getUserIds` gives for the call in a channel. */
const useAreVerified = (channel: Channel, getUserIds: (everyone: string[]) => string[]) => {
  const isEncrypted = useIsEncrypted(channel);
  const isKeyVerified = useVerifiedKeys();

  const isVerified = (state: RtcConnectionsState, userId: string) => {
    const key = state.voice?.encryption?.memberKeys[userId];

    return key !== undefined && isKeyVerified(userId, key) && !hasKeyConflict(state, userId);
  };

  return useClientStore('rtcConnections', (state) => {
    if (!isEncrypted || state.voice?.channelId !== channel.id) {
      return false;
    }

    const userIds = getUserIds(state.voice.userIds);

    return userIds.length > 0 && userIds.every((id) => isVerified(state, id));
  });
};

export const useIsVerified = (channel: Channel, userId: string) => useAreVerified(channel, () => [userId]);

/** For everyone in the call but the user. */
export const useIsCallVerified = (channel: Channel) => {
  const ownId = useCurrentUser()?.id;

  return useAreVerified(channel, (everyone) => everyone.filter((id) => id !== ownId));
};
