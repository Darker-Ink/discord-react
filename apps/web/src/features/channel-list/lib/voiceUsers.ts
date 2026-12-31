import { ChannelType, type Channel, type VoiceState } from '@discord-react/core';

/** In a stage, people who aren't speakers are suppressed. */
export const isInAudience = ({ type }: Channel, { suppress }: VoiceState) => {
  return type === ChannelType.GuildStageVoice && suppress;
};

/** People who share their screen come first. */
export const sortVoiceStates = (states: VoiceState[], getName: (userId: string) => string) => {
  const getKey = ({ user_id: id, self_stream: isStreaming }: VoiceState) => {
    return [isStreaming ? 0 : 1, getName(id).toLowerCase(), id].join('\0');
  };

  return states
    .map((state) => ({ state, key: getKey(state) }))
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .map(({ state }) => state);
};
