import { ChannelType, type Channel, type VoiceState } from '@discord-react/core';

/** In a stage, people who aren't speakers are suppressed. */
export const isInAudience = ({ type }: Channel, { suppress }: VoiceState) => {
  return type === ChannelType.GuildStageVoice && suppress;
};
