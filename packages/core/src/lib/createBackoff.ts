interface BackoffOptions {
  first: number;
  longest: number;
}

/** Waits longer after every failure, by a random amount, so not every client is back at the same moment. */
export const createBackoff = ({ first, longest }: BackoffOptions) => {
  let delay = first;
  let fails = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const cancel = () => clearTimeout(timer);

  return {
    getFails: () => fails,

    /** Takes the place of a try that still waits. Returns how long this one does. */
    retry: (run: () => void) => {
      fails += 1;
      delay = Math.min(delay + 2 * delay * Math.random(), longest);
      cancel();
      timer = setTimeout(run, delay);

      return delay;
    },

    /** It worked, so the next failure starts from the beginning. */
    reset: () => {
      cancel();
      fails = 0;
      delay = first;
    },

    cancel,
  };
};

export type Backoff = ReturnType<typeof createBackoff>;
