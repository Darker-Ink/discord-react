import type { Channel } from '@discord-react/core';
import { LoadingDots } from 'discord-mana';
import { Fragment } from 'react';
import { useTypingNames } from '@/features/composer/hooks/useTypingNames';
import { SlowModeStatus } from './SlowModeStatus';
import styles from './TypingRow.module.css';

const MAX_NAMES = 3;

const TypingText = ({ names }: { names: string[] }) => {
  if (names.length > MAX_NAMES) {
    return (
      <>
        <strong>Several people</strong> are typing...
      </>
    );
  }

  const separators = names.map((_name, index) => {
    if (index === names.length - 1) {
      return '';
    }

    return index === names.length - 2 ? ' and ' : ', ';
  });

  return (
    <>
      {names.map((name, index) => (
        <Fragment key={index}>
          <strong>{name}</strong>
          {separators[index]}
        </Fragment>
      ))}

      {names.length === 1 ? ' is typing...' : ' are typing...'}
    </>
  );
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
        {names.length > 0 && <TypingText names={names} />}
      </span>

      <SlowModeStatus channel={channel} isEmphasized={isSlowModeEmphasized} />
    </div>
  );
};
