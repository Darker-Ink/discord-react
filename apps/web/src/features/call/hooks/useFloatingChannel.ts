import { getStreamKey, type Channel } from '@discord/core';
import { useIsCallPoppedOut, usePoppedOutIds } from '@/features/call/lib/callWindows';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';

/** The call that's shown in a small window: the user's own, when there's something to see and they look elsewhere. */
export const useFloatingChannel = (): Channel | undefined => {
  const channelId = useClientStore('ownVoice', (voice) => voice.channelId);
  const { channelId: openChannelId } = useCurrentRoute();
  const channel = useChannel(channelId);
  const disabledUserIds = useClientStore('callVideos', (videos) => videos.disabledUserIds);

  const isPoppedOut = useIsCallPoppedOut();
  const poppedOutIds = usePoppedOutIds(channelId);

  const hasCamera = useClientStore('callParticipants', ({ calls }) => {
    return calls[channelId ?? '']?.participants.some(
      (person) =>
        person.kind === 'user' &&
        person.hasVideo &&
        !disabledUserIds.has(person.userId) &&
        !poppedOutIds.has(person.id),
    );
  });

  const hasStream = useClientStore('streams', ({ streams }) => {
    return Object.values(streams).some(
      (stream) => stream.channelId === channelId && !poppedOutIds.has(getStreamKey(stream)),
    );
  });

  return !isPoppedOut && channelId !== openChannelId && (hasCamera || hasStream) ? channel : undefined;
};
