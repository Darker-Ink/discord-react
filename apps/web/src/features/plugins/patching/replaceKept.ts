/** Deep enough for pages in a list of sections, and for what `lazy` loaded. */
const MAX_DEPTH = 4;

const isPlain = (value: object) => {
  const prototype: unknown = Object.getPrototypeOf(value);

  return prototype === Object.prototype || (prototype === null && !(Symbol.toStringTag in value));
};

const replaceIn = (container: unknown, old: unknown, next: unknown, depth: number, seen: Set<object>) => {
  if (typeof container !== 'object' || container === null || seen.has(container)) {
    return;
  }

  seen.add(container);

  const visit = (value: unknown, set: () => void) => {
    if (value === old) {
      set();
    } else if (depth < MAX_DEPTH) {
      replaceIn(value, old, next, depth + 1, seen);
    }
  };

  if (container instanceof Map) {
    container.forEach((value, key) => visit(value, () => container.set(key, next)));
  } else if (Array.isArray(container) || isPlain(container)) {
    for (const [key, { value, writable }] of Object.entries(Object.getOwnPropertyDescriptors(container))) {
      visit(value, () => writable && Reflect.set(container, key, next));
    }
  }
};

/**
 * Modules keep some values in others when they run, like a component in `memo` or a page in a list. Changes those too, in
 * everything that modules have at their top level.
 */
export const replaceKept = (old: unknown, next: unknown, values: Iterable<{ value: unknown }>) => {
  // Two equal numbers don't have to be the same thing.
  if (old === next || (typeof old !== 'function' && typeof old !== 'object') || old === null) {
    return;
  }

  const seen = new Set<object>();

  for (const { value } of values) {
    replaceIn(value, old, next, 0, seen);
  }
};
