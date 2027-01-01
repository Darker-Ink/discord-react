import { getJoinProblem, type Channel } from '@discord/core';
import { channelModals } from '@/features/channels';
import { client } from '@/shared/lib/client';

/** Joins a voice channel, unless nobody else fits in. */
export const joinVoice = (channel: Channel, options?: { video?: boolean }) => {
  switch (getJoinProblem(client.stores, client.permissions, channel)) {
    case 'full':
      void channelModals.voiceChannelFull.open();
      break;

    case null:
      client.voice.join(channel.guild_id ?? null, channel.id, options);
      break;

    default:
  }
};
