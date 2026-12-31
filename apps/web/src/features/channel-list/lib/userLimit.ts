import { ChannelType, type Channel, type Guild, type VoiceState } from '@discord-react/core';

/** How many people fit in a voice channel, or null when it has no limit. Videos have their own. */
export const getUserLimit = (channel: Channel, guild: Guild, states: VoiceState[]) => {
  const hasVideo = states.some(({ self_video: isVideoOn }) => isVideoOn);
  const isStage = channel.type === ChannelType.GuildStageVoice;
  const videoLimit = hasVideo && !isStage ? (guild.max_video_channel_users ?? 0) : 0;
  const ownLimit = channel.user_limit ?? 0;

  if (videoLimit > 0 && (ownLimit === 0 || videoLimit < ownLimit)) {
    return { limit: videoLimit, isForVideo: true };
  }

  return ownLimit > 0 && !isStage ? { limit: ownLimit, isForVideo: false } : null;
};
