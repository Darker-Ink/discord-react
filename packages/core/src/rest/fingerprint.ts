/**
 * Discord knows someone without an account by a fingerprint, and it becomes their id when they register. It's asked for
 * once, by the first request that needs it.
 */
export const createFingerprint = (load: () => Promise<{ fingerprint?: string }>) => {
  let current: Promise<string | undefined> | null = null;

  return {
    /** Undefined when Discord doesn't give one. Everything works without it. */
    get: () => {
      current ??= load().then(
        ({ fingerprint }) => fingerprint,
        () => {
          current = null;

          return undefined;
        },
      );

      return current;
    },

    /** They have an account now. */
    clear: () => {
      current = null;
    },
  };
};
