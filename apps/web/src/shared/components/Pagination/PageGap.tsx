import { Clickable, Heading, NumberInput } from 'discord-mana';
import clsx from 'clsx';
import { useState } from 'react';
import styles from './Pagination.module.css';

interface PageGapProps {
  count: number;

  /** Gets a page counted from 0. */
  onChange: (page: number) => void;
}

/** Pages that are left out. A click lets the user write which one they want. */
export const PageGap = ({ count, onChange }: PageGapProps) => {
  const [isWriting, setIsWriting] = useState(false);
  const [number, setNumber] = useState<number>();

  const close = () => {
    setIsWriting(false);
    setNumber(undefined);
  };

  if (isWriting) {
    return (
      <div className={styles.input}>
        <NumberInput
          autoFocus
          value={number}
          min={1}
          max={count}
          onChange={setNumber}
          onBlur={close}
          onKeyUp={({ key }) => {
            if (key === 'Enter' && number && number >= 1 && number <= count) {
              onChange(number - 1);
              close();
            }
          }}
        />
      </div>
    );
  }

  return (
    <Clickable onClick={() => setIsWriting(true)}>
      <Heading className={clsx(styles.button, styles.page, styles.gap)} variant="heading-xs/semibold" aria-hidden>
        …
      </Heading>
    </Clickable>
  );
};
