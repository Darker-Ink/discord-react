import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import styles from './CodeInput.module.css';

const LENGTH = 6;
const EMPTY_CODE = Array<string>(LENGTH).fill('');

interface CodeInputProps {
  'aria-label': string;

  /** Called as soon as it's complete. */
  onSubmit: (code: string) => void;
}

/** A box for every digit. */
export const CodeInput = ({ 'aria-label': label, onSubmit }: CodeInputProps) => {
  const [digits, setDigits] = useState(EMPTY_CODE);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  /** More than one digit goes into the next boxes too. */
  const enter = (index: number, text: string) => {
    const added = text.replaceAll(/\D/g, '').slice(0, LENGTH - index);

    const next = digits.map((digit, position) => {
      return position === index && added === '' ? '' : (added[position - index] ?? digit);
    });

    setDigits(next);

    if (next.every(Boolean)) {
      onSubmit(next.join(''));
    }

    if (added !== '') {
      inputs.current[Math.min(index + added.length, LENGTH - 1)]?.focus();
    }
  };

  const goBack = (index: number, event: KeyboardEvent) => {
    if (event.key === 'Backspace' && digits[index] === '' && index > 0) {
      event.preventDefault();
      enter(index - 1, '');
      inputs.current[index - 1]?.focus();
    }
  };

  const paste = (index: number, event: ClipboardEvent) => {
    event.preventDefault();
    enter(index, event.clipboardData.getData('text'));
  };

  return (
    <div className={styles.digits} role="group" aria-label={label}>
      {digits.map((digit, index) => (
        <input
          className={styles.digit}
          // The boxes never change places.
          key={index}
          ref={(input) => {
            inputs.current[index] = input;
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1}`}
          autoFocus={index === 0}
          onChange={(event) => enter(index, event.target.value.replace(digit, ''))}
          onFocus={(event) => event.target.select()}
          onKeyDown={(event) => goBack(index, event)}
          onPaste={(event) => paste(index, event)}
        />
      ))}
    </div>
  );
};
