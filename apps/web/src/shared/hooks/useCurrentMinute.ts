import { MINUTE } from '@discord/core';
import { useEffect, useState } from 'react';

/** The time, updated once a minute. */
export const useCurrentMinute = () => {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), MINUTE);

    return () => clearInterval(timer);
  }, []);

  return now;
};
