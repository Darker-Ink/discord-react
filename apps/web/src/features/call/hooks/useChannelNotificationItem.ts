import { getInheritedNotificationLevel, getOverride, type Channel } from '@discord/core';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { renderChannelNotificationItem } from '@/shared/lib/renderChannelNotificationItems';

/** What notifies in the channel of the call, for its menu. Nothing in a DM. */
export const useChannelNotificationItem = (channel: Channel) => {
  const { id, guild_id: guildId = '' } = channel;
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);

  return (
    guild &&
    renderChannelNotificationItem(
      channel,
      getOverride(settings, id),
      getInheritedNotificationLevel(channel, settings, guild),
    )
  );
};
