import type { MfaChallenge } from '@discord-react/core';
import { useState } from 'react';
import { client } from '@/shared/lib/client';
import { useRequest } from './useRequest';

export const useSmsCode = (challenge: MfaChallenge) => {
  /** Partly hidden. */
  const [phone, setPhone] = useState<string | null>(null);

  const { run, isLoading, error } = useRequest(async () => setPhone(await client.auth.sendMfaSms(challenge)));

  const sentStatus = phone && `We've sent a message to ${phone}. Please enter the code you received.`;

  return {
    phone,
    status: isLoading ? 'Sending...' : sentStatus,
    send: run,
    isSending: isLoading,
    error,
  };
};

export type SmsCode = ReturnType<typeof useSmsCode>;
