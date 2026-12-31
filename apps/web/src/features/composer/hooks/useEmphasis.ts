import { useCallback, useEffect, useState } from 'react';

const DURATION = 1000;

/** Returns whether something stands out, and a function that makes it stand out for a second. */
export const useEmphasis = () => {
  const [isEmphasized, setIsEmphasized] = useState(false);
  const emphasize = useCallback(() => setIsEmphasized(true), []);

  useEffect(() => {
    if (!isEmphasized) {
      return;
    }

    const timer = setTimeout(() => setIsEmphasized(false), DURATION);

    return () => clearTimeout(timer);
  }, [isEmphasized]);

  return [isEmphasized, emphasize] as const;
};
