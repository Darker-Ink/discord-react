import type { Message } from '@discord-react/core';
import { Message as MessageView, renderEmbedMarkdown, renderMessageMarkdown } from 'discord-mana';
import { useRowResolvers } from '@/features/messages/hooks/useRowResolvers';
import { useShownMessage } from '@/features/messages/hooks/useShownMessage';
import { useChannel } from '@/shared/hooks/useEntities';
import styles from './MessagePreview.module.css';

/** A message that can't be clicked, for a question about it. */
export const MessagePreview = ({ message }: { message: Message }) => {
  const guildId = useChannel(message.channel_id)?.guild_id ?? null;
  const shown = useShownMessage(message, guildId);
  const resolvers = useRowResolvers(message, guildId);

  return (
    <div className={styles.preview} inert>
      <MessageView
        message={{ ...shown, reactions: [] }}
        resolvers={resolvers}
        renderMarkdown={renderMessageMarkdown}
        renderEmbedMarkdown={renderEmbedMarkdown}
        shouldDisableInteractiveComponents
      />
    </div>
  );
};
