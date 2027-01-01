import type { MfaChallenge } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { useEffect, useEffectEvent, useState } from 'react';
import { useFormSubmit } from '@/features/modals';
import { showAnswer } from '@/features/auth/lib/showAnswer';
import { client } from '@/shared/lib/client';

/** Sends a text message whenever `isOpen` turns true. */
export const useSmsCode = (challenge: MfaChallenge, isOpen: boolean) => {
  /** Partly hidden. */
  const [phone, setPhone] = useState<string | null>(null);

  const { submit, isPending, error } = useFormSubmit(
    showAnswer(async () => setPhone(await client.auth.sendMfaSms(challenge.ticket))),
  );

  const send = useEffectEvent(() => void submit());

  useEffect(() => {
    if (isOpen) {
      send();
    }
  }, [isOpen]);

  return {
    status: phone
      ? intl.formatToPlainString(t.TWO_FA_ENTER_SMS_TOKEN_SENT, { phoneNumber: phone })
      : intl.string(t.TWO_FA_ENTER_SMS_TOKEN_SENDING),
    send: () => void submit(),
    isSending: isPending,
    error,
  };
};

export type SmsCode = ReturnType<typeof useSmsCode>;
