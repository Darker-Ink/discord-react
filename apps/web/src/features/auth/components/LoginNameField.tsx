import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { Field } from 'discord-mana';
import { useId, useState, type Ref } from 'react';
import { CountryPicker } from './CountryPicker';
import styles from './LoginNameField.module.css';

interface LoginNameFieldProps {
  value: string;
  error?: string;

  /** A phone number needs the country's code in front of it. */
  hasCountryCode: boolean;

  inputRef: Ref<HTMLInputElement>;
  onChange: (value: string) => void;
}

export const LoginNameField = ({ value, error, hasCountryCode, inputRef, onChange }: LoginNameFieldProps) => {
  const id = useId();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <Field label={intl.string(t.FORM_LABEL_EMAIL_OR_PHONE_NUMBER)} id={id} errorMessage={error} required>
      <div className={clsx(styles.field, isFocused && styles.focused, error && styles.invalid)}>
        <CountryPicker isShown={hasCountryCode} />

        <input
          className={styles.input}
          id={id}
          ref={inputRef}
          name="email"
          value={value}
          maxLength={999}
          aria-invalid={Boolean(error)}
          autoComplete="username webauthn"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          required
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </div>
    </Field>
  );
};
