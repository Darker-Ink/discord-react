import { ChannelType, type Channel } from '@discord/core';
import { useMemo } from 'react';
import { getSearchPlace } from '@/features/search/lib/searchPlace';
import { useAccountSetting } from '@/shared/hooks/useAccountSetting';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useGuild, useUser } from '@/shared/hooks/useEntities';
import { getUserTag } from '@/shared/lib/names';

/** What a search from this channel goes through, and its name. */
export const useSearchPlace = (channel: Channel) => {
  const isCrossDm = useAccountSetting('isCrossDmSearchEnabled');
  const guild = useGuild(channel.guild_id);
  const recipient = useUser(channel.recipient_ids?.[0]);
  const channelName = useChannelName(channel);
  const { id, guild_id: guildId } = channel;

  // eslint-disable-next-line react-hooks/exhaustive-deps -- nothing else of the channel matters.
  const place = useMemo(() => getSearchPlace(channel, isCrossDm), [id, guildId, isCrossDm]);

  const username = channel.type === ChannelType.DM && recipient ? getUserTag(recipient) : undefined;

  return { place, name: username ?? guild?.name ?? channelName };
};
