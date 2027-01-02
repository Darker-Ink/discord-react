/** Deep enough for pages in a list of sections, and for what `lazy` loaded. */
const MAX_DEPTH = 4;

interface Kept {
  value: unknown;
  write: (value: unknown) => void;
}

/** What was there before, and what's there now. */
type Changes = Map<unknown, unknown>;

/** Two equal numbers don't have to be the same thing. */
const isReference = (value: unknown) => typeof value === 'function' || (typeof value === 'object' && value !== null);

const isPlain = (value: object) => {
  const prototype: unknown = Object.getPrototypeOf(value);

  return prototype === Object.prototype || (prototype === null && !(Symbol.toStringTag in value));
};

const replaceIn = (container: unknown, changes: Changes, depth: number, seen: Set<object>) => {
  if (typeof container !== 'object' || container === null || seen.has(container)) {
    return;
  }

  seen.add(container);

  const visit = (value: unknown, set: (next: unknown) => void) => {
    if (changes.has(value)) {
      set(changes.get(value));
    } else if (depth < MAX_DEPTH) {
      replaceIn(value, changes, depth + 1, seen);
    }
  };

  if (container instanceof Map) {
    container.forEach((value, key) => visit(value, (next) => container.set(key, next)));
  } else if (Array.isArray(container) || isPlain(container)) {
    for (const [key, { value, writable }] of Object.entries(Object.getOwnPropertyDescriptors(container))) {
      visit(value, (next) => writable && Reflect.set(container, key, next));
    }
  }
};

/**
 * Modules keep some values in others when they run, like a component in `memo` or a page in a list. Changes those too, in
 * everything that modules have at their top level.
 */
export const replaceKept = (replaced: Iterable<readonly [old: unknown, next: unknown]>, values: Iterable<Kept>) => {
  const changes: Changes = new Map([...replaced].filter(([old, next]) => old !== next && isReference(old)));

  if (changes.size === 0) {
    return;
  }

  const seen = new Set<object>();

  for (const { value, write } of values) {
    if (changes.has(value)) {
      write(changes.get(value));
    } else {
      replaceIn(value, changes, 0, seen);
    }
  }
};
