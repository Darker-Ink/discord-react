import { ME, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Whether someone in a voice channel or call has their camera on. */
export const useHasVideo = ({ id, guild_id: guildId = ME }: Channel) => {
  return useClientStore('voiceStates', ({ voiceStates }) => {
    return Object.values(voiceStates[guildId] ?? {}).some(
      ({ channel_id: channelId, self_video: isOnCamera }) => channelId === id && isOnCamera,
    );
  });
};
