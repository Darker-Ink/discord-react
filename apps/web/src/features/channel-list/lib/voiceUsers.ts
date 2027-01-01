import { ChannelType, isStageSpeaker, type Channel, type VoiceState } from '@discord/core';

/** In a stage, only some people speak. Who was invited to still listens until they accept. */
export const isInAudience = ({ type }: Channel, state: VoiceState) => {
  return type === ChannelType.GuildStageVoice && !isStageSpeaker(state);
};
