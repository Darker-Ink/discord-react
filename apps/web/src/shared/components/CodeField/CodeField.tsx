import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import clsx from 'clsx';
import { FocusRing } from 'discord-mana';
import styles from './CodeField.module.css';

export interface CodeFieldProps {
  length?: number;
  disabled?: boolean;

  /** Called as soon as the last digit is in. */
  onComplete: (code: string) => void;

  /** Read out by screen readers. */
  'aria-label'?: string;
}

const ARROW_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/** A box for each digit of a code. */
export const CodeField = ({
  length = 6,
  disabled = false,
  onComplete,
  'aria-label': label = 'Code',
}: CodeFieldProps) => {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(''));
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const focus = (index: number) => {
    const input = inputs.current[Math.min(Math.max(index, 0), length - 1)];

    input?.focus();
    input?.select();
  };

  const update = (next: string[]) => {
    setDigits(next);

    if (next.every(Boolean)) {
      onComplete(next.join(''));
    }
  };

  /** Fills in one digit, or as many as were pasted or filled in by the browser. */
  const insert = (index: number, text: string) => {
    const added = text.replace(/\D/g, '').slice(0, length - index);

    if (added) {
      update(digits.map((digit, position) => added[position - index] ?? digit));
      focus(index + added.length);
    }
  };

  const clear = (index: number) => setDigits(digits.with(index, ''));

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key === 'Backspace') {
      event.preventDefault();

      if (digits[index]) {
        clear(index);
      } else if (index > 0) {
        clear(index - 1);
        focus(index - 1);
      }
    } else if (event.key in ARROW_STEPS) {
      event.preventDefault();
      focus(index + ARROW_STEPS[event.key]);
    } else if (/^\d$/.test(event.key) && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      insert(index, event.key);
    }
  };

  const handlePaste = (event: ClipboardEvent, index: number) => {
    event.preventDefault();
    insert(index, event.clipboardData.getData('text'));
  };

  return (
    <div className={styles.field} role="group" aria-label={label}>
      {digits.map((digit, index) => (
        <FocusRing key={index}>
          <input
            ref={(input) => {
              inputs.current[index] = input;
            }}
            className={clsx(styles.digit, { [styles.half]: index === length / 2 })}
            aria-label={`Digit ${index + 1} of ${length}`}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            autoFocus={index === 0}
            disabled={disabled}
            value={digit}
            onChange={({ currentTarget }) => insert(index, currentTarget.value.replace(digit, ''))}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onPaste={(event) => handlePaste(event, index)}
          />
        </FocusRing>
      ))}
    </div>
  );
};
