import { useState } from 'react';
import { errorMessage } from '@/features/modals/lib/errorMessage';

/** Runs an action once at a time and keeps what went wrong. */
export const useSubmit = <Args extends unknown[] = []>(action: (...args: Args) => unknown, onSuccess?: () => void) => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (...args: Args) => {
    if (isPending) {
      return;
    }

    setError(undefined);
    setIsPending(true);

    try {
      await action(...args);
      onSuccess?.();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setIsPending(false);
    }
  };

  return { submit, isPending, error, clearError: () => setError(undefined) };
};
