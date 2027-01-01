import type { StoreApi } from 'zustand/vanilla';

let depth = 0;
let copies = new WeakSet<object>();

const listeners = new Set<() => void>();

/** Whether more events come right away, so it's too early to show anything. */
const isBatching = () => depth > 0;

/** Handles many events as one. Stores change with each, but `followStore` only looks once. */
export const batch = (run: () => void) => {
  depth += 1;

  try {
    run();
  } finally {
    depth -= 1;

    if (depth === 0) {
      copies = new WeakSet();
      listeners.forEach((listener) => listener());
    }
  }
};

/** Like the store's `subscribe`, but it's called once for many events, when they're all done. */
export const followStore = <State>(
  { subscribe }: Pick<StoreApi<State>, 'subscribe'>,
  listener: (state: State, previous: State) => void,
) => {
  /** What the store had before the batch, and has now. */
  let change: { state: State; previous: State } | null = null;

  const notify = () => {
    if (change) {
      const { state, previous } = change;

      change = null;
      listener(state, previous);
    }
  };

  const unsubscribe = subscribe((state, previous) => {
    change = { state, previous: change ? change.previous : previous };

    if (!isBatching()) {
      notify();
    }
  });

  listeners.add(notify);

  return () => {
    listeners.delete(notify);
    unsubscribe();
  };
};

/**
 * A copy of a large object in a store, to change it. Copies that were made in the same batch are changed again, because
 * nobody saw them yet. Without that, hundreds of events copy thousands of people each.
 */
export const copyToChange = <Value extends object>(value: Value): Value => {
  if (copies.has(value)) {
    return value;
  }

  const copy = { ...value };

  if (isBatching()) {
    copies.add(copy);
  }

  return copy;
};
