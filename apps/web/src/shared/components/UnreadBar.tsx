import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, Text } from 'discord-mana';
import { useState } from 'react';
import styles from './UnreadBar.module.css';

const ICON_SIZE = { size: 'custom', width: 14, height: 14, color: 'currentColor' } as const;

interface UnreadBarProps {
  position: 'top' | 'bottom';
  isShown: boolean;

  /** 0 when there are only unread messages. */
  mentionCount: number;

  /** Takes the place of the usual text, for narrow lists. */
  text?: string;

  /** Should scroll to what's unread. */
  onClick: () => void;

  className?: string;
}

/** Tells that there's something unread outside of a scroller. Its parent needs `position: relative`. */
export const UnreadBar = ({ position, isShown, mentionCount, text, onClick, className }: UnreadBarProps) => {
  // Keeps the text while it moves away.
  const [shownCount, setShownCount] = useState(mentionCount);

  if (isShown && shownCount !== mentionCount) {
    setShownCount(mentionCount);
  }

  const Icon = position === 'top' ? ChevronSmallUpIcon : ChevronSmallDownIcon;

  return (
    <div className={clsx(styles.container, styles[position])}>
      <Clickable
        className={clsx(styles.bar, shownCount > 0 && styles.mentions, !isShown && styles.hidden, className)}
        aria-hidden={!isShown}
        onClick={onClick}
      >
        {shownCount === 0 && <Icon {...ICON_SIZE} />}

        <Text variant="body-xs/semibold" color="none" lineClamp={1}>
          {text ??
            (shownCount === 0
              ? intl.string(t.NEW_UNREADS)
              : intl.formatToPlainString(t.NEW_MENTIONS_COUNT, { count: shownCount }))}
        </Text>
      </Clickable>
    </div>
  );
};
