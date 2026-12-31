import { useEffect, useState } from 'react';
import { MINUTE } from '@/features/events/lib/dates';

/** The current time, updated every minute. */
export const useNow = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), MINUTE);

    return () => clearInterval(interval);
  }, []);

  return now;
};
