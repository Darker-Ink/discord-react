import { useEffect, useState } from 'react';
import { SILENCE } from '@/features/voice';

/** A short break isn't a problem. */
const DELAY = 2000;

/** Whether nothing at all came from the microphone for a while. */
export const useIsSilent = (level: number, isOn: boolean) => {
  const [isSilent, setSilent] = useState(false);
  const isQuiet = isOn && level <= SILENCE;

  useEffect(() => {
    if (!isQuiet) {
      return;
    }

    const timer = setTimeout(() => setSilent(true), DELAY);

    return () => {
      clearTimeout(timer);
      setSilent(false);
    };
  }, [isQuiet]);

  return isSilent;
};
