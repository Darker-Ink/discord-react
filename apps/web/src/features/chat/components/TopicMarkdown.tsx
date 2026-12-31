import type { Channel } from '@discord-react/core';
import {
  Markdown,
  MessageActionsContext,
  MessageResolversContext,
  useMessageResolvers,
  type MessageActions,
} from 'discord-mana';
import { useMemo } from 'react';
import { useLocation } from 'wouter';
import { useNavigation } from '@/shared/hooks/useNavigation';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { getChannelPath } from '@/shared/lib/routes';

interface TopicMarkdownProps {
  channel: Channel;
  topic: string;

  /** Puts everything on one line. */
  isInline?: boolean;

  /** Called when a mention goes to another channel. */
  onNavigate?: () => void;
}

export const TopicMarkdown = ({ channel, topic, isInline = false, onNavigate }: TopicMarkdownProps) => {
  const { id, guild_id: guildId } = channel;
  const [, navigate] = useLocation();
  const navigation = useNavigation(id, (messageId) => navigate(getChannelPath(guildId, id, messageId)));

  const emojiResolvers = useMessageResolvers();
  const channelResolvers = useResolvers(guildId);
  const resolvers = useMemo(() => ({ ...emojiResolvers, ...channelResolvers }), [emojiResolvers, channelResolvers]);

  const actions: MessageActions = {
    ...navigation,

    onMarkdownInteraction: (interaction) => {
      navigation.onMarkdownInteraction?.(interaction);

      if (interaction.type === 'channel') {
        onNavigate?.();
      }
    },
  };

  return (
    <MessageResolversContext.Provider value={resolvers}>
      <MessageActionsContext.Provider value={actions}>
        <Markdown
          content={isInline ? topic.replaceAll('\n', ' ') : topic}
          preset="channelTopic"
          context={{ channelId: id }}
        />
      </MessageActionsContext.Provider>
    </MessageResolversContext.Provider>
  );
};
