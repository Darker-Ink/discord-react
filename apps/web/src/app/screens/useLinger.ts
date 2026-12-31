import { useEffect, useState } from 'react';

/** Stays true for a while after it turned false, so something can fade out. */
export const useLinger = (isWanted: boolean, duration: number) => {
  const [isShown, setIsShown] = useState(isWanted);

  if (isWanted && !isShown) {
    setIsShown(true);
  }

  useEffect(() => {
    if (!isWanted) {
      const timer = setTimeout(() => setIsShown(false), duration);

      return () => clearTimeout(timer);
    }
  }, [isWanted, duration]);

  return isShown;
};
