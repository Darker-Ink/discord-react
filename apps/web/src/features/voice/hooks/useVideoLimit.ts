import { ChannelType, ME, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';

/** How many people can be in a channel while someone has their camera on, and whether there are more. */
export const useVideoLimit = ({ id, type, guild_id: guildId }: Channel) => {
  const guild = useGuild(guildId);

  const count = useClientStore('voiceParticipants', ({ participants }) => {
    return participants[guildId ?? ME]?.[id]?.length ?? 0;
  });

  const limit =
    (type === ChannelType.GuildStageVoice ? guild?.max_stage_video_channel_users : guild?.max_video_channel_users) ?? 0;

  return { limit, isReached: guild !== undefined && limit > 0 && count > limit };
};
