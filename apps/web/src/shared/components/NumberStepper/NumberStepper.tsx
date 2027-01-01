import { intl, t } from '@discord/i18n';
import { IconButton, MinusIcon, PlusSmallIcon, TextInput } from 'discord-mana';
import { clsx } from 'clsx';
import { useState } from 'react';
import styles from './NumberStepper.module.css';

interface NumberStepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  className?: string;
}

/** A number with a button to each side. */
export const NumberStepper = ({ value, min, max, onChange, className }: NumberStepperProps) => {
  const [isEmpty, setIsEmpty] = useState(false);
  const isLowest = isEmpty || value <= min;
  const isHighest = isEmpty || value >= max;

  const change = (next: number) => {
    setIsEmpty(false);
    onChange(Math.min(Math.max(next, min), max));
  };

  const type = (text: string) => {
    const next = Number.parseInt(text, 10);

    if (text === '' || text === '-') {
      setIsEmpty(true);
      onChange(min);
    } else if (!Number.isNaN(next)) {
      change(next);
    }
  };

  return (
    <div className={clsx(styles.stepper, className)}>
      <IconButton
        variant="icon-only"
        size="sm"
        icon={MinusIcon}
        aria-label={intl.string(t.DECREMENT)}
        disabled={isLowest}
        onClick={() => change(value - 1)}
      />

      <div className={styles.value}>
        <TextInput value={isEmpty ? '' : String(value)} onChange={type} />
      </div>

      <IconButton
        variant="icon-only"
        size="sm"
        icon={PlusSmallIcon}
        aria-label={intl.string(t.INCREMENT)}
        disabled={isHighest}
        onClick={() => change(value + 1)}
      />
    </div>
  );
};
