import { DAY, getSnowflakeTime, isOptedIn, isOptInEnabled } from '@discord/core';
import { useState } from 'react';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuildSettings, useMember } from '@/shared/hooks/useEntities';

const NEW_FOR = 7 * DAY;

/** Channels of the last week that the user never opened and doesn't follow. */
export const useNewChannelIds = (guildId: string) => {
  const groups = useChannelGroups(guildId);
  const settings = useGuildSettings(guildId);
  const joinedAt = useMember(guildId, useCurrentUser()?.id)?.joined_at;
  const [openedAt] = useState(Date.now);
  const since = Math.max(openedAt - NEW_FOR, Date.parse(joinedAt ?? '') || Infinity);

  return useClientStore('readStates', ({ readStates }) => {
    return groups
      .flatMap(({ channels }) => channels)
      .filter((channel) => {
        const isFollowed = isOptInEnabled(settings) && isOptedIn(channel, settings);

        return getSnowflakeTime(channel.id) > since && !readStates.get(channel.id)?.lastReadId && !isFollowed;
      })
      .map(({ id }) => id);
  });
};
