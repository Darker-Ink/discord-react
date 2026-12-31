import { getErrorMessage, type MfaMethod } from '@discord-react/core';
import { Button, ButtonGroup, Text, TextInput } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { useRequest } from '@/features/auth/hooks/useRequest';
import type { SmsCode } from '@/features/auth/hooks/useSmsCode';
import { MFA_METHODS } from '@/features/auth/lib/mfaMethods';
import styles from './MfaCodeForm.module.css';

interface MfaCodeFormProps {
  method: MfaMethod;

  /** Adds a button that sends the message again. */
  sms?: SmsCode;

  /** It's done moving in. The focus would make it jump before that. */
  isReady: boolean;

  onSubmit: (code: string) => Promise<void>;

  /** Missing when there's only one method. */
  onOpenList?: () => void;
}

export const MfaCodeForm = ({ method, sms, isReady, onSubmit, onOpenList }: MfaCodeFormProps) => {
  const { label, placeholder, minLength, isNumeric, normalize } = MFA_METHODS[method];
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { run, isLoading, error } = useRequest(onSubmit);

  const code = normalize(text);
  const shownError = error ?? sms?.error;

  useEffect(() => {
    if (isReady) {
      inputRef.current?.focus();
    }
  }, [isReady]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void run(code);
      }}
    >
      <div className={styles.content}>
        <div className={styles.codeAndResend}>
          <div className={styles.code}>
            <TextInput
              label={label}
              placeholder={placeholder}
              value={text}
              inputRef={inputRef}
              inputMode={isNumeric ? 'numeric' : undefined}
              autoComplete="one-time-code"
              autoCapitalize="none"
              spellCheck={false}
              onChange={setText}
            />
          </div>

          {sms && (
            <Button variant="secondary" text="Resend SMS?" loading={sms.isSending} onClick={() => void sms.send()} />
          )}
        </div>

        {shownError != null && (
          <Text className={styles.error} variant="body-sm/normal" color="text-feedback-critical" role="alert">
            {getErrorMessage(shownError)}
          </Text>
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
