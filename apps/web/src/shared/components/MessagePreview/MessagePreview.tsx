import clsx from 'clsx';
import { Message, renderEmbedMarkdown, renderMessageMarkdown, type APIMessage } from 'discord-mana';
import styles from './MessagePreview.module.css';

export interface MessagePreviewProps {
  message: APIMessage;
  className?: string;
}

/** A message shown inside a modal. Nothing in it can be clicked or focused. */
export const MessagePreview = ({ message, className }: MessagePreviewProps) => (
  <div inert className={clsx(styles.preview, className)}>
    <Message
      message={message}
      renderMarkdown={renderMessageMarkdown}
      renderEmbedMarkdown={renderEmbedMarkdown}
      shouldDisableInteractiveComponents
    />
  </div>
);
