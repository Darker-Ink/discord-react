interface CallLimit {
  calls: number;

  /** In milliseconds. */
  every: number;
}

/** Calls above the limit wait, and only the last one of them is made. */
export const limitCalls = (call: () => void, { calls, every }: CallLimit) => {
  let freeAt: number[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  const run = () => {
    const now = Date.now();

    clearTimeout(timer);
    freeAt = freeAt.filter((time) => time > now);

    if (freeAt.length < calls) {
      freeAt.push(now + every);
      call();
    } else {
      timer = setTimeout(run, freeAt[0] - now);
    }
  };

  return run;
};
