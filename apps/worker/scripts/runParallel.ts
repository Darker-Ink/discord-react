/** Goes through a list, a few at a time. Waits for all of them, also when some fail, and throws the first error then. */
export const runParallel = async <Item>(items: Item[], limit: number, run: (item: Item) => Promise<void>) => {
  const queue = [...items];

  const work = async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) {
      await run(item);
    }
  };

  const results = await Promise.allSettled(Array.from({ length: limit }, work));
  const failed = results.find((result) => result.status === 'rejected');

  if (failed) {
    throw failed.reason;
  }
};
