import {
  ChannelType,
  getStageState,
  groupStage,
  isStageModerator,
  type Channel,
  type StageGroups,
  type StageState,
} from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';

const EMPTY: StageGroups = { speakers: [], audience: [], requests: [] };

export interface Stage extends StageGroups {
  /** Undefined until someone starts it. */
  topic: string | undefined;

  isLive: boolean;

  /** Null while the user isn't in it. */
  ownState: StageState | null;

  isModerator: boolean;
}

/** Who's on a stage and who listens. */
export const useStage = (channel: Channel): Stage => {
  const { id, guild_id: guildId = '' } = channel;
  const guild = useGuild(guildId);
  const ownId = useCurrentUser()?.id ?? '';
  const ownMember = useMember(guildId, ownId);
  const participants = useClientStore('voiceParticipants', (state) => state.participants[guildId]?.[id]);
  const instance = useClientStore('stageInstances', ({ stageInstances }) => stageInstances[id]);
  const isInStage = useClientStore('ownVoice', ({ channelId }) => channelId === id);
  const own = participants?.find(({ state }) => state.user_id === ownId);

  const groups = useMemo(() => (guild && participants ? groupStage(guild, participants) : EMPTY), [guild, participants]);

  return {
    ...groups,
    topic: instance?.topic,
    isLive: instance !== undefined,
    ownState: isInStage && own ? getStageState(own.state) : null,
    isModerator:
      guild !== undefined &&
      channel.type === ChannelType.GuildStageVoice &&
      isStageModerator(guild, channel, ownMember, ownId),
  };
};
