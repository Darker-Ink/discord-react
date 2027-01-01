import { useState } from 'react';
import { errorMessage } from '@/features/modals/lib/errorMessage';

/** Runs an action once at a time and keeps what went wrong, unless `onError` takes care of that. */
export const useSubmit = <Args extends unknown[] = []>(
  action: (...args: Args) => unknown,
  onSuccess?: () => void,
  onError?: (error: unknown) => void,
) => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (...args: Args) => {
    if (isPending) {
      return;
    }

    setError(undefined);

    try {
      const result = action(...args);

      // Without this a mistake that's found right away would make the button flash.
      if (result instanceof Promise) {
        setIsPending(true);
        await result;
      }

      onSuccess?.();
    } catch (caught) {
      if (onError) {
        onError(caught);
      } else {
        setError(errorMessage(caught));
      }
    } finally {
      setIsPending(false);
    }
  };

  const clearError = () => setError(undefined);

  return { submit, isPending, error, clearError };
};
