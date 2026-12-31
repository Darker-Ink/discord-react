import type { Channel } from '@discord-react/core';
import { channelModals } from '@/features/channels';
import { TopicMarkdown } from '@/features/chat/components/TopicMarkdown';
import { getGuild } from '@/shared/lib/guildData';

export const openChannelTopic = (channel: Channel) => {
  void channelModals.topic.open({
    channel,
    rulesChannelId: getGuild(channel.guild_id)?.rules_channel_id,
    renderTopic: (onClose) => <TopicMarkdown channel={channel} topic={channel.topic ?? ''} onNavigate={onClose} />,
  });
};
