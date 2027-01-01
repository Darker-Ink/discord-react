/** Something that's fetched when it's needed. The old value stays while it's loading again, and when that fails. */
export interface Loadable<Value> {
  value?: Value;
  isLoading: boolean;

  /** Why the last try failed. */
  error?: unknown;

  /** When the value came, in milliseconds. */
  loadedAt?: number;
}

export const toLoaded = <Value>(value: Value): Loadable<Value> => ({ value, isLoading: false, loadedAt: Date.now() });

/** Changes the value of something that was loaded before. */
export const updateLoaded = <Value>(
  record: Record<string, Loadable<Value>>,
  key: string,
  update: (value: Value) => Value,
): Record<string, Loadable<Value>> => {
  const loadable = record[key];

  if (loadable?.value === undefined) {
    return record;
  }

  const value = update(loadable.value);

  return value === loadable.value ? record : { ...record, [key]: { ...loadable, value } };
};
