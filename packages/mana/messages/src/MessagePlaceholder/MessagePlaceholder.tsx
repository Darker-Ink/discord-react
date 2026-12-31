import clsx from 'clsx';
import { useMessageDisplayCompact } from '../Message/messageDisplay';
import { PlaceholderBlob } from './PlaceholderBlob';
import styles from './MessagePlaceholder.module.css';

const COMPACT_TIME_WIDTH = 50;

export interface MessagePlaceholderProps {
  /** Pixels at the default font size, like the other widths. */
  usernameWidth: number;
  /** The width of each message's text. */
  contentWidths: readonly number[];
  /** An attachment under the last message. */
  attachment?: { width: number; height: number };
  /** The space above the group. */
  groupSpacing?: number;
  /** Defaults to `MessageDisplayCompactContext`. */
  compact?: boolean;
}

/** Stands in for a group of messages by one author while they load. */
export const MessagePlaceholder = ({
  usernameWidth,
  contentWidths,
  attachment,
  groupSpacing = 16,
  compact: compactProp,
}: MessagePlaceholderProps) => {
  const compact = useMessageDisplayCompact(compactProp);
  const username = (
    <div className={styles.header}>
      <PlaceholderBlob width={usernameWidth} opacity={0.15} />
    </div>
  );
  return contentWidths.map((width, index) => {
    const isGroupStart = index === 0;
    const isLast = index === contentWidths.length - 1;
    const content = (
      <div className={styles.content}>
        <PlaceholderBlob width={width} opacity={0.06} />
      </div>
    );
    return (
      <div
        key={index}
        aria-hidden
        className={clsx(styles.wrapper, compact ? styles.compact : styles.cozy)}
        style={isGroupStart ? { marginTop: `${groupSpacing / 16}rem` } : undefined}
      >
        {compact ? (
          <div className={styles.contents}>
            <PlaceholderBlob
              width={COMPACT_TIME_WIDTH}
              className={clsx(styles.compactTimestamp, { [styles.hidden]: !isGroupStart })}
            />
            {username}
            {content}
          </div>
        ) : (
          <>
            {isGroupStart ? <div className={styles.avatar} style={{ opacity: 0.08 }} /> : null}
            {isGroupStart ? username : null}
            {content}
          </>
        )}
        {attachment != null && isLast ? (
          <div className={styles.attachmentContainer}>
            <div className={styles.attachment} style={{ opacity: 0.03, ...attachment }} />
          </div>
        ) : null}
      </div>
    );
  });
};

MessagePlaceholder.displayName = 'MessagePlaceholder';
