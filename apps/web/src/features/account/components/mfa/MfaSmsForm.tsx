import { useEffect, useRef, useState } from 'react';
import { Button, Field, TextInput, useStableCallback } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { ModalForm } from '@/features/account/components/form/ModalForm';
import { useFocusWhen } from '@/features/account/hooks/useFocusWhen';
import { sendMfaSms } from '@/features/account/lib/mfaActions';
import styles from './MfaSmsForm.module.css';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

const CODE_LENGTH = 6;

/** Answers with a code from a text message. The message is sent when the step opens. */
export const MfaSmsForm = ({ isReady, onAnswer, ...step }: MfaStepProps) => {
  const { ticket } = step.challenge;

  const [code, setCode] = useState('');
  const [phone, setPhone] = useState<string>();
  const inputRef = useFocusWhen(isReady);
  const hasSent = useRef(false);

  const canSubmit = code.trim().length === CODE_LENGTH;

  const sending = useSubmit(async () => setPhone(await sendMfaSms(ticket)));
  const answering = useSubmit(() => onAnswer({ type: 'sms', data: code.trim() }));

  const sendFirst = useStableCallback(() => {
    if (!hasSent.current) {
      hasSent.current = true;
      void sending.submit();
    }
  });

  useEffect(() => {
    if (isReady) {
      sendFirst();
    }
  }, [isReady, sendFirst]);

  const sentText = phone && `We've sent a message to ${phone}. Please enter the code you received.`;
  const subtitle = sentText ?? (sending.isPending ? 'Sending...' : undefined);

  return (
    <ModalForm canSubmit={canSubmit} onSubmit={answering.submit}>
      <MfaStep
        {...step}
        subtitle={subtitle}
        action={{ text: 'Confirm', type: 'submit', disabled: !canSubmit, loading: answering.isPending }}
      >
        <Field label="Enter Discord Auth Code" errorMessage={answering.error ?? sending.error}>
          <div className={styles.row}>
            <TextInput
              aria-label="Enter Discord Auth Code"
              inputRef={inputRef}
              placeholder="6-digit authentication code"
              maxLength={10}
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              disabled={answering.isPending}
              onChange={setCode}
            />

            <Button
              variant="secondary"
              text="Resend SMS?"
              loading={sending.isPending}
              onClick={() => void sending.submit()}
            />
          </div>
        </Field>
      </MfaStep>
    </ModalForm>
  );
};
