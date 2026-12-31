import type { Message } from '@discord-react/core';
import { renderMessageMarkdown } from 'discord-mana';
import styles from './LastMessage.module.css';
import { Person } from './Person';

/** One line of a message, with who wrote it. */
export const LastMessage = ({ message, guildId }: { message: Message; guildId: string }) => {
  const { id, channel_id: channelId, content, author } = message;

  return (
    <>
      <Person user={author} guildId={guildId} />
      <span>:&nbsp;</span>

      <span className={styles.content}>
        {content
          ? renderMessageMarkdown(content, { kind: 'reply-preview', messageId: id, channelId })
          : 'Click to see attachment'}
      </span>
    </>
  );
};
