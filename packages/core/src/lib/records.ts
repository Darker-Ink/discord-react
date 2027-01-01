export const keyBy = <Item>(items: Iterable<Item>, getKey: (item: Item) => string): Record<string, Item> => {
  return Object.fromEntries(Array.from(items, (item) => [getKey(item), item]));
};

export const keyById = <Item extends { id: string }>(items: Iterable<Item>) => keyBy(items, ({ id }) => id);

export const omit = <Value>(record: Record<string, Value>, ...keys: string[]): Record<string, Value> => {
  const copy = { ...record };

  for (const key of keys) {
    delete copy[key];
  }

  return copy;
};

/** Returns the same record when the key isn't in it. */
export const updateKey = <Value>(
  record: Record<string, Value>,
  key: string,
  update: (value: Value) => Value,
): Record<string, Value> => {
  const value = record[key];

  if (value === undefined) {
    return record;
  }

  const next = update(value);

  return next === value ? record : { ...record, [key]: next };
};
