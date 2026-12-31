import { useState } from 'react';

/** Keeps track of a request that a form or button starts. */
export const useRequest = <Args extends unknown[]>(request: (...args: Args) => Promise<unknown>) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const run = async (...args: Args) => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await request(...args);
    } catch (reason) {
      setError(reason);
    } finally {
      setIsLoading(false);
    }
  };

  return { run, isLoading, error, clearError: () => setError(null) };
};
