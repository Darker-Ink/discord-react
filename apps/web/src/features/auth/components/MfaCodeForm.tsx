import { getErrorMessage, type MfaMethod } from '@discord-react/core';
import { Button, ButtonGroup, TextInput } from 'discord-mana';
import { useState } from 'react';
import { useRequest } from '@/features/auth/hooks/useRequest';
import type { SmsCode } from '@/features/auth/hooks/useSmsCode';
import { MFA_METHODS } from '@/features/auth/lib/mfaMethods';
import styles from './MfaForm.module.css';

interface MfaCodeFormProps {
  method: MfaMethod;

  /** Adds a button that sends the message again. */
  sms?: SmsCode;

  onSubmit: (code: string) => Promise<void>;

  /** Missing when there's only one method. */
  onOpenList?: () => void;
}

export const MfaCodeForm = ({ method, sms, onSubmit, onOpenList }: MfaCodeFormProps) => {
  const { label, placeholder, description, minLength, isNumeric, normalize } = MFA_METHODS[method];
  const [text, setText] = useState('');
  const { run, isLoading, error } = useRequest(onSubmit);

  const code = normalize(text);
  const shownError = error ?? sms?.error;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void run(code);
      }}
    >
      <div className={styles.content}>
        <TextInput
          label={label}
          description={description}
          placeholder={placeholder}
          value={text}
          error={shownError ? getErrorMessage(shownError) : undefined}
          inputMode={isNumeric ? 'numeric' : undefined}
          autoComplete="one-time-code"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          onChange={setText}
        />

        {sms && (
          <Button
            variant="secondary"
            size="sm"
            text="Resend SMS"
            loading={sms.isSending}
            onClick={() => void sms.send()}
          />
        )}
      </div>

      <footer className={styles.footer}>
        <ButtonGroup fullWidth>
          {onOpenList && <Button variant="secondary" text="Verify with something else" onClick={onOpenList} />}
          <Button type="submit" text="Confirm" disabled={code.length < minLength} loading={isLoading} />
        </ButtonGroup>
      </footer>
    </form>
  );
};
