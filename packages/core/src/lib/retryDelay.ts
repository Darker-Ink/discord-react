interface RetryDelays {
  first: number;
  longest: number;
}

/** Twice as long after every failed try. It's partly random, so not every client is back at the same moment. */
export const getRetryDelay = (retries: number, { first, longest }: RetryDelays) => {
  const delay = Math.min(first * 2 ** retries, longest);

  return delay * (0.5 + Math.random() / 2);
};
