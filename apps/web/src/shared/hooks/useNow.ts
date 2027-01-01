import { SECOND } from '@discord/core';
import { useEffect, useState } from 'react';

/** The time, updated every second until `until`. */
export const useNow = (until = Infinity) => {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const update = () => {
      const time = Date.now();

      setNow(time);

      if (time >= until) {
        clearInterval(timer);
      }
    };

    const timer = setInterval(update, SECOND);

    update();

    return () => clearInterval(timer);
  }, [until]);

  return now;
};
