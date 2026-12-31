/** Holds this many entries. Adding one more forgets the one that was used longest ago. */
export const createRecentMap = <Value>(max: number) => {
  // Maps keep the order entries were added in.
  const entries = new Map<string, Value>();

  const set = (key: string, value: Value) => {
    entries.delete(key);
    entries.set(key, value);

    if (entries.size > max) {
      entries.delete(entries.keys().next().value!);
    }
  };

  return {
    set,
    has: (key: string) => entries.has(key),
    delete: (key: string) => entries.delete(key),
    keys: () => [...entries.keys()],
    toRecord: (): Record<string, Value> => Object.fromEntries(entries),

    /** Counts as using it. */
    get: (key: string) => {
      const value = entries.get(key);

      if (value !== undefined) {
        set(key, value);
      }

      return value;
    },
  };
};

export type RecentMap<Value> = ReturnType<typeof createRecentMap<Value>>;
