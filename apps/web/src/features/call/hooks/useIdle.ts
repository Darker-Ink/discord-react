import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/** In milliseconds. */
const IDLE_TIMEOUT = 2000;

export interface Idle {
  isIdle: boolean;

  /** The mouse moved. */
  wake: () => void;

  /** The mouse left. */
  rest: () => void;

  /** Keeps everything there while something is open, until the returned function is called. */
  hold: () => () => void;
}

/** Notices when the mouse doesn't move for a while. */
export const useIdle = (): Idle => {
  const [isIdle, setIdle] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const holdsRef = useRef(new Set<object>());

  const wake = useCallback(() => {
    setIdle(false);
    clearTimeout(timerRef.current);

    if (holdsRef.current.size === 0) {
      timerRef.current = setTimeout(() => setIdle(true), IDLE_TIMEOUT);
    }
  }, []);

  const rest = useCallback(() => {
    if (holdsRef.current.size === 0) {
      clearTimeout(timerRef.current);
      setIdle(true);
    }
  }, []);

  const hold = useCallback(() => {
    const key = {};

    holdsRef.current.add(key);
    wake();

    return () => {
      holdsRef.current.delete(key);
      wake();
    };
  }, [wake]);

  useEffect(() => {
    timerRef.current = setTimeout(() => setIdle(true), IDLE_TIMEOUT);

    return () => clearTimeout(timerRef.current);
  }, []);

  return useMemo(() => ({ isIdle, wake, rest, hold }), [isIdle, wake, rest, hold]);
};
