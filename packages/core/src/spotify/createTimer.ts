/** One thing that may happen later. */
export const createTimer = () => {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const stop = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  const start = (delay: number, run: () => void) => {
    stop();

    timer = setTimeout(() => {
      timer = undefined;
      run();
    }, delay);
  };

  return {
    start,
    stop,

    /** Leaves one that already runs as it is. */
    startOnce: (delay: number, run: () => void) => {
      if (timer === undefined) {
        start(delay, run);
      }
    },
  };
};

export type Timer = ReturnType<typeof createTimer>;
