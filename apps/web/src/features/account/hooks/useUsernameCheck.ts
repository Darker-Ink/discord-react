import { useEffect, useRef, useState } from 'react';
import { APIError } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { getUsernameProblem } from '@/features/account/lib/username';
import { errorMessage } from '@/features/modals';
import { client } from '@/shared/lib/client';

export interface UsernameStatus {
  isAvailable: boolean;
  message: string;
}

const TYPING_PAUSE = 800;

/** Being unable to check says nothing about the name. Discord checks again when it's saved. */
const isAboutUsername = (error: unknown): error is APIError => {
  return error instanceof APIError && error.status < 500 && ![401, 429].includes(error.status);
};

const getStatus = async (username: string): Promise<UsernameStatus | undefined> => {
  const problem = getUsernameProblem(username);

  if (problem) {
    return { isAvailable: false, message: problem };
  }

  try {
    const isTaken = await client.account.isUsernameTaken(username);

    return {
      isAvailable: !isTaken,
      message: intl.string(isTaken ? t.POMELO_EXISTING_FLOW_ERROR_UNAVAILABLE : t.POMELO_EXISTING_FLOW_AVAILABLE),
    };
  } catch (error) {
    return isAboutUsername(error) ? { isAvailable: false, message: errorMessage(error) } : undefined;
  }
};

/**
 * Tells if a new username is fine, once the typing stops. Until then it keeps what it said about the last one.
 * Undefined while there's nothing to say.
 */
export const useUsernameCheck = (username: string, currentUsername: string): UsernameStatus | undefined => {
  const [status, setStatus] = useState<UsernameStatus>();
  const known = useRef(new Map<string, UsernameStatus | undefined>());

  const isUnchanged = username === '' || username === currentUsername;

  if (isUnchanged && status) {
    setStatus(undefined);
  }

  useEffect(() => {
    if (isUnchanged) {
      return;
    }

    let isOutdated = false;

    const check = async () => {
      const result = known.current.has(username) ? known.current.get(username) : await getStatus(username);

      known.current.set(username, result);

      if (!isOutdated) {
        setStatus(result);
      }
    };

    const timer = setTimeout(() => void check(), known.current.has(username) ? 0 : TYPING_PAUSE);

    return () => {
      isOutdated = true;
      clearTimeout(timer);
    };
  }, [username, isUnchanged]);

  return status;
};
