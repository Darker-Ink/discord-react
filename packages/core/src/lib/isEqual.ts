const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** Compares plain data from the API, nested or not. */
export const isEqual = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) {
    return true;
  }

  if (!isObject(a) || !isObject(b) || Array.isArray(a) !== Array.isArray(b)) {
    return false;
  }

  const keys = Object.keys(a);

  return keys.length === Object.keys(b).length && keys.every((key) => key in b && isEqual(a[key], b[key]));
};

/** The new state with the old values where they're equal. Gives the old state back when all of them are. */
export const keepEqual = <State extends object>(previous: State, next: State): State => {
  const names = Object.keys(next) as (keyof State)[];
  const changed = names.filter((name) => !isEqual(previous[name], next[name]));

  return changed.length === 0
    ? previous
    : { ...previous, ...(Object.fromEntries(changed.map((name) => [name, next[name]])) as Partial<State>) };
};
