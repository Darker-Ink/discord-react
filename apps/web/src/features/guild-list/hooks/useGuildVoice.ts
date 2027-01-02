import { ChannelType, isBlockedOrIgnored, isChannelMuted, type Guild } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const { channels, guildSettings, relationships, stageInstances } = client.stores;

/** As text, so that it stays the same while nobody comes or goes. */
const join = (ids: Iterable<string>) => [...new Set(ids)].join(' ');

const split = (text: string) => (text === '' ? [] : text.split(' '));

/** Who talks, shares their screen or is on a stage in a server, for its tooltip. */
export const useGuildVoice = ({ id: guildId, afk_channel_id: afkId }: Guild) => {
  const text = useClientStore('voiceStates', ({ voiceStates }) => {
    const settings = guildSettings.getState().settings[guildId];

    const states = Object.values(voiceStates[guildId] ?? {}).flatMap((state) => {
      const channel = channels.getState().channels[state.channel_id];
      const isShown = channel && channel.id !== afkId && !isBlockedOrIgnored(relationships.getState(), state.user_id);

      return isShown ? [{ ...state, channel }] : [];
    });

    const isStage = ({ channel }: (typeof states)[number]) => channel.type === ChannelType.GuildStageVoice;
    const isMuted = ({ channel }: (typeof states)[number]) => isChannelMuted(channel, settings);

    const inStages = states.filter(
      (state) => isStage(state) && stageInstances.getState().stageInstances[state.channel_id],
    );

    const streaming = states.filter((state) => state.self_stream && !isMuted(state));
    const talking = states.filter((state) => !isStage(state) && !isMuted(state) && !streaming.includes(state));

    return {
      speakers: join(inStages.filter((state) => !state.suppress).map((state) => state.user_id)),
      voice: join(talking.map((state) => state.user_id)),
      streams: join(streaming.map((state) => state.user_id)),
      listenerCount: inStages.filter((state) => state.suppress).length,
    };
  });

  return {
    speakerIds: split(text.speakers),
    voiceIds: split(text.voice),
    streamIds: split(text.streams),
    listenerCount: text.listenerCount,
  };
};
