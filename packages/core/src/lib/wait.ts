/** Ends early when the signal is aborted, it doesn't throw. */
export const wait = (duration: number, signal?: AbortSignal) => {
  return new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', finish);
      resolve();
    };

    const timer = setTimeout(finish, duration);

    signal?.addEventListener('abort', finish);
  });
};
