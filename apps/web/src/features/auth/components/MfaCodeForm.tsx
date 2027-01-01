import type { MfaMethod } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button, ButtonGroup, Text, TextInput } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { useFormSubmit } from '@/features/modals';
import { getGeneralError } from '@/features/auth/lib/getGeneralError';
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
  const { label, placeholder, autoComplete, minLength, maxLength, clean } = MFA_METHODS[method];
  const [code, setCode] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Backup codes have a dash that isn't part of them.
  const form = useFormSubmit(() => onSubmit(code.replaceAll('-', '')));
  const error = getGeneralError(form, []) ?? sms?.error;

  useEffect(() => {
    if (isReady) {
      inputRef.current?.focus();
    }
  }, [isReady]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.submit();
      }}
    >
      <div className={styles.content}>
        <div className={styles.codeAndResend}>
          <div className={styles.code}>
            <TextInput
              label={intl.string(label)}
              placeholder={intl.string(placeholder)}
              value={code}
              inputRef={inputRef}
              minLength={minLength}
              maxLength={maxLength}
              autoComplete={autoComplete}
              spellCheck={false}
              disabled={form.isPending}
              onChange={(text) => {
                setCode(clean(text));

                if (method === 'backup') {
                  form.clearErrors();
                }
              }}
            />
          </div>

          {sms && (
            <Button
              variant="secondary"
              text={intl.string(t.MFA_SMS_RESEND)}
              loading={sms.isSending}
              onClick={sms.send}
            />
          )}
        </div>

        {error && (
          <Text className={styles.error} variant="body-sm/normal" color="text-feedback-critical" role="alert">
            {error}
          </Text>
        )}
      </div>

      <footer className={styles.footer}>
        <ButtonGroup fullWidth>
          {onOpenList && <Button variant="secondary" text={intl.string(t.MFA_V2_GO_TO_SELECT)} onClick={onOpenList} />}

          <Button
            type="submit"
            text={intl.string(t.CONFIRM)}
            disabled={code.length < minLength}
            loading={form.isPending}
          />
        </ButtonGroup>
      </footer>
    </form>
  );
};
