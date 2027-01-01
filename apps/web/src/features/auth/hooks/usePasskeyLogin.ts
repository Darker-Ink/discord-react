import { useState } from 'react';
import { getPasskey } from '@/features/auth/lib/getPasskey';
import { client } from '@/shared/lib/client';

export const usePasskeyLogin = () => {
  const [isPending, setIsPending] = useState(false);

  const logIn = async () => {
    setIsPending(true);

    try {
      await client.auth.loginWithPasskey(getPasskey);
    } catch {
      // Like in Discord's own client, nothing happens when there's no passkey or the user changes their mind.
    } finally {
      setIsPending(false);
    }
  };

  return { isPending, logIn: () => void logIn() };
};

export type PasskeyLogin = ReturnType<typeof usePasskeyLogin>;
