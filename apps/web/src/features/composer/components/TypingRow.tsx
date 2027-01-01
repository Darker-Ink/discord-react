import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { LoadingDots } from 'discord-mana';
import { useTypingNames } from '@/features/composer/hooks/useTypingNames';
import { SlowModeStatus } from './SlowModeStatus';
import styles from './TypingRow.module.css';

const renderTypingText = ([a, b, c, ...others]: string[]) => {
  if (others.length > 0) {
    return intl.format(t.SEVERAL_USERS_TYPING_STRONG, {});
  }

  if (c) {
    return intl.format(t.THREE_USERS_TYPING, { a, b, c });
  }

  return b ? intl.format(t.TWO_USERS_TYPING, { a, b }) : intl.format(t.ONE_USER_TYPING, { a });
};

interface TypingRowProps {
  channel: Channel;

  /** See `SlowModeStatus`. */
  isSlowModeEmphasized: boolean;
}

/** Who's typing and the slow mode, above the input. */
export const TypingRow = ({ channel, isSlowModeEmphasized }: TypingRowProps) => {
  const names = useTypingNames(channel);

  return (
    <div className={styles.row}>
      {names.length > 0 && <LoadingDots className={styles.dots} dotRadius={3.5} themed />}

      <span className={styles.text} aria-live="polite" aria-atomic>
        {names.length > 0 && renderTypingText(names)}
      </span>

      <SlowModeStatus channel={channel} isEmphasized={isSlowModeEmphasized} />
    </div>
  );
};
