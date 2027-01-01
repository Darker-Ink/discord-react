import { lists } from '@discord/settings';
import clsx from 'clsx';
import styles from './UnreadPill.module.css';

interface UnreadPillProps {
  isUnread?: boolean;
  isHovered?: boolean;
  isSelected?: boolean;
  isDimmed?: boolean;
  isQuiet?: boolean;

  /** Small ones are for channels. */
  size?: 'medium' | 'small';
}

/** The white pill on the left edge of a list. Its parent needs `position: relative`. */
export const UnreadPill = ({
  isUnread = false,
  isHovered = false,
  isSelected = false,
  isDimmed = false,
  isQuiet = false,
  size = 'medium',
}: UnreadPillProps) => {
  const hasDots = lists.use('unreadDots');

  return (
    <span
      className={clsx(
        styles.track,
        size === 'small' && styles.small,
        isDimmed && styles.dimmed,
        isQuiet && styles.quiet,
      )}
      aria-hidden
    >
      <span
        className={clsx(
          styles.pill,
          hasDots && isUnread && styles.unread,
          isHovered && styles.hovered,
          isSelected && styles.selected,
        )}
      />
    </span>
  );
};
