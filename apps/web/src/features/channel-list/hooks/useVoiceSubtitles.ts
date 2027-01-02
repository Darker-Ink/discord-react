import { isVocal, type Channel, type VoiceChannelInfo } from '@discord/core';
import { lists } from '@discord/settings';
import { useEffect, useMemo } from 'react';
import { getVoiceSubtitle, type VoiceSubtitle } from '@/features/channel-list/lib/voiceSubtitle';
import { useAccess } from '@/shared/hooks/useAccess';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const NO_SUBTITLES = new Map<string, VoiceSubtitle>();
const NO_INFO: Record<string, VoiceChannelInfo> = {};

/** The second lines of a server's voice channels, by channel id. */
export const useVoiceSubtitles = (guildId: string, channels: Channel[]) => {
  const areShown = lists.use('voiceStatuses');
  const connectedId = useClientStore('ownVoice', ({ channelId }) => channelId);
  const info = useClientStore('voiceChannels', (state) => state.info[guildId] ?? NO_INFO);
  const stages = useClientStore('stageInstances', ({ stageInstances }) => stageInstances);

  const events = useClientStore('scheduledEvents', ({ scheduledEvents }) => scheduledEvents);

  // Who may set a status comes from here.
  const access = useAccess(guildId);

  useEffect(() => client.voice.requestChannelInfo(guildId), [guildId]);

  return useMemo(() => {
    if (!areShown) {
      return NO_SUBTITLES;
    }

    return new Map(
      channels.filter(isVocal).flatMap((channel) => {
        const { id } = channel;

        const subtitle = getVoiceSubtitle(channel, {
          info: info[id],
          stage: stages[id],
          isConnected: id === connectedId,
          events,
        });

        return subtitle ? [[id, subtitle] as const] : [];
      }),
    );

    // eslint-disable-next-line react-hooks/exhaustive-deps -- `access` is only a reason to look everything up again.
  }, [areShown, channels, info, stages, events, connectedId, access]);
};
