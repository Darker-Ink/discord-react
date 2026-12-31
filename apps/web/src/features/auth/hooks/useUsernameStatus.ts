import { useEffect, useState } from 'react';
import type { UsernameStatus } from '@/features/auth/lib/usernameStatus';
import { client } from '@/shared/lib/client';

/** Discord doesn't like to be asked for every letter. */
const TYPING_PAUSE = 800;

/** Asks Discord whether someone else has the name. */
export const useUsernameStatus = (username: string): UsernameStatus => {
  const [answer, setAnswer] = useState<{ username: string; isTaken: boolean } | null>(null);

  useEffect(() => {
    if (username === '') {
      return;
    }

    let isOutdated = false;

    const check = async () => {
      const isTaken = await client.auth.isUsernameTaken(username);

      if (!isOutdated) {
        setAnswer({ username, isTaken });
      }
    };

    // Without an answer, the registration still says when something's wrong with it.
    const timer = setTimeout(() => void check().catch(() => undefined), TYPING_PAUSE);

    return () => {
      isOutdated = true;
      clearTimeout(timer);
    };
  }, [username]);

  if (answer?.username !== username) {
    return 'unknown';
  }

  return answer.isTaken ? 'taken' : 'available';
};
