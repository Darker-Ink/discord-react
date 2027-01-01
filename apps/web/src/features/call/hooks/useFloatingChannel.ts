import type { Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';

/** The call that's shown in a small window: the user's own, when there's something to see and they look elsewhere. */
export const useFloatingChannel = (): Channel | undefined => {
  const channelId = useClientStore('ownVoice', (voice) => voice.channelId);
  const { channelId: openChannelId } = useCurrentRoute();
  const channel = useChannel(channelId);
  const disabledUserIds = useClientStore('callVideos', (videos) => videos.disabledUserIds);

  const hasCamera = useClientStore('callParticipants', ({ calls }) => {
    return calls[channelId ?? '']?.participants.some(
      (person) => person.kind === 'user' && person.hasVideo && !disabledUserIds.has(person.userId),
    );
  });

  const hasStream = useClientStore('streams', ({ streams }) => {
    return Object.values(streams).some((stream) => stream.channelId === channelId);
  });

  return channelId !== openChannelId && (hasCamera || hasStream) ? channel : undefined;
};
