import { useCallback, useEffect, useState } from 'react';

/** Returns whether something stands out, and a function that makes it stand out for a moment. */
export const useEmphasis = (duration = 1000) => {
  const [isEmphasized, setIsEmphasized] = useState(false);
  const emphasize = useCallback(() => setIsEmphasized(true), []);

  useEffect(() => {
    if (!isEmphasized) {
      return;
    }

    const timer = setTimeout(() => setIsEmphasized(false), duration);

    return () => clearTimeout(timer);
  }, [isEmphasized, duration]);

  return [isEmphasized, emphasize] as const;
};
