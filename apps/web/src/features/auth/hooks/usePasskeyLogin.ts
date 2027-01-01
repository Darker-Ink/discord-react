import { useState } from 'react';

import { client } from '@/shared/lib/client';
import { signWithSecurityKey } from '@/shared/lib/webauthn';

export const usePasskeyLogin = () => {
  const [isPending, setIsPending] = useState(false);

  const logIn = async () => {
    setIsPending(true);

    try {
      await client.auth.loginWithPasskey(signWithSecurityKey);
    } catch {
      // Like in Discord's own client, nothing happens when there's no passkey or the user changes their mind.
    } finally {
      setIsPending(false);
    }
  };

  return { isPending, logIn: () => void logIn() };
};

export type PasskeyLogin = ReturnType<typeof usePasskeyLogin>;
