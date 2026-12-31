import clsx from 'clsx';
import { Message, renderEmbedMarkdown, renderMessageMarkdown, type APIMessage, type MessageProps } from 'discord-mana';
import styles from './MessagePreview.module.css';

export interface MessagePreviewProps {
  message: APIMessage;
  resolvers?: MessageProps['resolvers'];
  className?: string;
}

/** A message shown inside a modal. Nothing in it can be clicked or focused. */
export const MessagePreview = ({ message, resolvers, className }: MessagePreviewProps) => (
  <div inert className={clsx(styles.preview, className)}>
    <Message
      message={message}
      resolvers={resolvers}
      renderMarkdown={renderMessageMarkdown}
      renderEmbedMarkdown={renderEmbedMarkdown}
      shouldDisableInteractiveComponents
    />
  </div>
);
