import { useEffect, useState } from 'react';

/** The seconds that are left. */
export const useCountdown = (seconds: number) => {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left > 0) {
      const timer = setTimeout(() => setLeft(left - 1), 1000);

      return () => clearTimeout(timer);
    }
  }, [left]);

  return left;
};
