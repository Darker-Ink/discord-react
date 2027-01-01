import { isEqual } from '@discord/core';
import { useState } from 'react';

interface History<Value> {
  steps: Value[];
  index: number;
}

/** A value whose changes can be undone. */
export const useHistory = <Value>(createFirst: () => Value) => {
  const [{ steps, index }, setHistory] = useState<History<Value>>(() => ({ steps: [createFirst()], index: 0 }));
  const value = steps[index] as Value;

  const change = (next: Value) => {
    if (!isEqual(next, value)) {
      setHistory({ steps: [...steps.slice(0, index + 1), next], index: index + 1 });
    }
  };

  /** Goes one step back with -1, and forward with 1. Gives what it is then. */
  const move = (by: -1 | 1) => {
    const next = Math.min(Math.max(index + by, 0), steps.length - 1);

    setHistory({ steps, index: next });

    return steps[next] as Value;
  };

  return { value, change, move };
};
