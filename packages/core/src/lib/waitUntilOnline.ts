/** Resolves right away with a connection, or where there's no way to know. */
export const waitUntilOnline = (signal?: AbortSignal) => {
  return new Promise<void>((resolve) => {
    if (globalThis.navigator?.onLine !== false || signal?.aborted) {
      resolve();

      return;
    }

    globalThis.addEventListener('online', () => resolve(), { once: true, signal });
    signal?.addEventListener('abort', () => resolve(), { once: true });
  });
};
