import { ChannelType, isEventActive, Permissions, type Channel, type Guild } from '@discord/core';
import { GuildScheduledEventEntityType } from 'discord-api-types/v10';
import { useHiddenNotices } from '@/features/events/lib/hiddenNotices';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { canInGuild, getChannel } from '@/shared/lib/guildData';

/** An event, a stage or both. */
export interface LiveNoticeContent {
  id: string;
  topic: string;
  event?: ScheduledEvent;
  channel?: Channel;
}

/** What goes on in a server right now. An event comes before a stage without one. */
export const useLiveNotice = (guild: Guild): LiveNoticeContent | null => {
  const hidden = useHiddenNotices();

  const isVisible = (channel: Channel | undefined): channel is Channel => {
    return channel?.guild_id === guild.id && canInGuild(guild, Permissions.ViewChannel, channel);
  };

  const event = useClientStore('scheduledEvents', ({ scheduledEvents }) => {
    return Object.values(scheduledEvents).find((item) => {
      return (
        item.guild_id === guild.id && isEventActive(item) && (!item.channel_id || isVisible(getChannel(item.channel_id)))
      );
    });
  });

  const stage = useClientStore('stageInstances', ({ stageInstances }) => {
    const own = event?.channel_id ? stageInstances[event.channel_id] : undefined;

    return own ?? Object.values(stageInstances).find(({ channel_id: id }) => isVisible(getChannel(id)));
  });

  if (event && !hidden[event.id] && event.entity_type !== GuildScheduledEventEntityType.StageInstance) {
    return { id: event.id, topic: event.name, event, channel: getChannel(event.channel_id) };
  }

  const channel = stage && getChannel(stage.channel_id);

  if (stage && channel?.type === ChannelType.GuildStageVoice && !hidden[stage.id]) {
    return { id: stage.id, topic: stage.topic, event, channel };
  }

  return null;
};
