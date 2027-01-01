import { ChannelType, isEventActive, type Channel } from '@discord/core';
import { clickVoiceChannel, joinVoice } from '@/features/voice';
import { getChannel } from '@/shared/lib/guildData';
import { openServer } from '@/shared/lib/openServer';
import type { ScheduledEvent } from './types';

/** Joins a channel. A stage is opened too. */
export const joinLiveChannel = (channel: Channel) => {
  if (channel.type === ChannelType.GuildStageVoice) {
    void clickVoiceChannel(channel, { openChannelId: null, hasMentions: false });
  } else {
    void joinVoice(channel);
  }
};

export const joinEvent = ({ channel_id: channelId }: ScheduledEvent) => {
  const channel = getChannel(channelId);

  if (channel) {
    joinLiveChannel(channel);
  }
};

/** Goes to the server, and to the event's channel while it's going on. */
export const openEventServer = (event: ScheduledEvent) => {
  const channelId = isEventActive(event) ? event.channel_id : null;

  void openServer(event.guild_id, channelId ?? undefined);
};
