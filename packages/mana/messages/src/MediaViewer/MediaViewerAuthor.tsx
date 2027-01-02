import clsx from 'clsx';
import { Avatar } from '@discord-mana/components';
import { BotTag } from '../Message/BotTag';
import { MessageUsername, getBotTagType, type MessageAuthor } from '../Message/MessageHeader';
import { MessageTimestamp } from '../Message/MessageTimestamp';
import type { APIMessage } from '../Message/types';
import type { APIResolvedChannel } from '../MessageComponents/resolvers';
import styles from './Header.module.css';

export interface MediaViewerAuthorProps {
  message: APIMessage;
  author: MessageAuthor;
  avatarUrl: string;
  channel?: Pick<APIResolvedChannel, 'type'> | null;
  /** From the viewer, which fades it. */
  className?: string;
}

/** Who sent the media and when, in the viewer's corner. */
export const MediaViewerAuthor = ({ message, author, avatarUrl, channel, className }: MediaViewerAuthorProps) => {
  const botTagType = getBotTagType(message);
  return (
    <>
      <Avatar
        size="SIZE_40"
        src={avatarUrl}
        aria-label={message.author.username}
        className={clsx(styles.authorAvatar, className)}
      />
      <div className={clsx(styles.author, className)}>
        <div inert className={styles.authorNameWrapper}>
          <MessageUsername
            author={author}
            channel={channel}
            systemTag={botTagType != null ? <BotTag type={botTagType} /> : undefined}
            className={styles.authorName}
          />
        </div>
        <MessageTimestamp timestamp={message.timestamp} className={styles.timestamp} tooltipPosition="bottom" />
      </div>
    </>
  );
};

MediaViewerAuthor.displayName = 'MediaViewerAuthor';
