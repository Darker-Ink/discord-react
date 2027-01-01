import { MINUTE } from '@discord/core';
import { useEffect, useState } from 'react';

/** The current time, updated every minute. */
export const useNow = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), MINUTE);

    return () => clearInterval(interval);
  }, []);

  return now;
};
