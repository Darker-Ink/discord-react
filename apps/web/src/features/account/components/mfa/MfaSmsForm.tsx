import { useEffect, useRef, useState } from 'react';
import { intl, t } from '@discord-react/intl';
import { Button, Stack, TextInput, useStableCallback } from 'discord-mana';
import { useSubmit, ModalForm } from '@/features/modals';
import { useFocusWhen } from '@/features/account/hooks/useFocusWhen';
import { client } from '@/shared/lib/client';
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

  const sending = useSubmit(async () => setPhone(await client.auth.sendMfaSms(ticket)));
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
        error={answering.error ?? sending.error}
      >
        <Stack direction="horizontal" gap={8} align="end">
          <TextInput
            label={intl.string(t.TWO_FA_ENTER_TOKEN_NO_BACKUP_LABEL)}
            inputRef={inputRef}
            placeholder={intl.string(t.TWO_FA_AUTH_CODE_NO_BACKUP)}
            maxLength={10}
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            disabled={answering.isPending}
            onChange={setCode}
          />

          <Button
            variant="secondary"
            text={intl.string(t.MFA_SMS_RESEND)}
            loading={sending.isPending}
            onClick={() => void sending.submit()}
          />
        </Stack>
      </MfaStep>
    </ModalForm>
  );
};
