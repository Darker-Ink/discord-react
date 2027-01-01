import { useEffect, useState } from 'react';
import { getUsernameProblem } from '@/features/account/lib/username';
import { client } from '@/shared/lib/client';

export interface UsernameStatus {
  isAvailable: boolean;
  message: string;
}

const TYPING_PAUSE = 800;

const AVAILABLE: UsernameStatus = { isAvailable: true, message: 'Username is available. Nice!' };

const TAKEN: UsernameStatus = {
  isAvailable: false,
  message: 'Username is unavailable. Try adding numbers, letters, underscores _ , or periods.',
};

/** Asks Discord if a new username is free, once the typing stops. Undefined while there's nothing to say. */
export const useUsernameCheck = (username: string, currentUsername: string): UsernameStatus | undefined => {
  const [checked, setChecked] = useState<{ username: string; isTaken: boolean }>();

  const isUnchanged = username === '' || username === currentUsername;
  const problem = isUnchanged ? undefined : getUsernameProblem(username);
  const canCheck = !isUnchanged && !problem;

  useEffect(() => {
    if (!canCheck) {
      return;
    }

    let isOutdated = false;

    const check = async () => {
      // Being unable to check isn't a reason to stop someone. Discord checks again when it's saved.
      const isTaken = await client.account.isUsernameTaken(username).catch(() => undefined);

      if (isTaken !== undefined && !isOutdated) {
        setChecked({ username, isTaken });
      }
    };

    const timer = setTimeout(() => void check(), TYPING_PAUSE);

    return () => {
      isOutdated = true;
      clearTimeout(timer);
    };
  }, [username, canCheck]);

  if (problem) {
    return { isAvailable: false, message: problem };
  }

  if (!canCheck || checked?.username !== username) {
    return undefined;
  }

  return checked.isTaken ? TAKEN : AVAILABLE;
};
