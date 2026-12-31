import { ChannelType } from '@discord-react/core';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useGuild, useUser } from '@/shared/hooks/useEntities';
import type { Channel } from '@discord-react/core';

/** What a search from this channel goes through: its whole server, or the DM. */
export const useSearchPlace = (channel: Channel) => {
  const guild = useGuild(channel.guild_id);
  const recipient = useUser(channel.recipient_ids?.[0]);
  const name = useChannelName(channel);

  if (channel.type === ChannelType.DM) {
    return recipient?.username ?? name;
  }

  return guild?.name ?? name;
};
