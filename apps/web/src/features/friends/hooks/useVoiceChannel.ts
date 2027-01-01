import { ME, Permissions, type Channel } from '@discord-react/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const isVisible = (channel: Channel) => {
  return !channel.guild_id || client.permissions.getChannel(channel.id) & Permissions.ViewChannel;
};

/** The voice channel or call that someone is in, when the user may know about it. */
export const useVoiceChannel = (userId: string): Channel | undefined => {
  const channelId = useClientStore('voiceStates', ({ voiceStates }) => {
    const states = Object.entries(voiceStates).flatMap(([key, states]) => (key === ME ? [] : (states[userId] ?? [])));

    return (states[0] ?? voiceStates[ME]?.[userId])?.channel_id;
  });

  const channel = useClientStore('channels', ({ channels }) => channels[channelId ?? '']);

  return channel && isVisible(channel) ? channel : undefined;
};
