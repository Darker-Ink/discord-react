import { chunk } from '@core/lib';

/** Makes a function that waits for the other calls at the same time, and then loads all of their keys together. */
export const createBatch = (size: number, load: (keys: string[]) => Promise<void>) => {
  let waiting: { keys: Set<string>; done: Promise<void> } | null = null;

  const loadAll = async (keys: Set<string>) => {
    // The other calls come before this.
    await new Promise((resolve) => setTimeout(resolve));

    waiting = null;

    for (const part of chunk([...keys], size)) {
      await load(part);
    }
  };

  return (key: string) => {
    if (!waiting) {
      const keys = new Set<string>();

      waiting = { keys, done: loadAll(keys) };
    }

    waiting.keys.add(key);

    return waiting.done;
  };
};
