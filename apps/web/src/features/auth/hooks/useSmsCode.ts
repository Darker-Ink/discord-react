import type { MfaChallenge } from '@discord-react/core';
import { useEffect, useEffectEvent, useState } from 'react';
import { useFormSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';

/** Sends a text message whenever `isOpen` turns true. */
export const useSmsCode = (challenge: MfaChallenge, isOpen: boolean) => {
  /** Partly hidden. */
  const [phone, setPhone] = useState<string | null>(null);

  const { submit, isPending, error } = useFormSubmit(async () =>
    setPhone(await client.auth.sendMfaSms(challenge.ticket)),
  );

  const send = useEffectEvent(() => void submit());

  useEffect(() => {
    if (isOpen) {
      send();
    }
  }, [isOpen]);

  return {
    status: phone ? `We've sent a message to ${phone}. Please enter the code you received.` : 'Sending...',
    send: () => void submit(),
    isSending: isPending,
    error,
  };
};

export type SmsCode = ReturnType<typeof useSmsCode>;
