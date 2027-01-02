import { useState } from 'react';
import { joinServer } from '@/features/discovery/lib/enterServer';

/** Joins the server that the user looks around in. Afterwards what has the button goes away, or it's ready again. */
export const useJoining = (guildId: string, source: string) => {
  const [isJoining, setJoining] = useState(false);

  const join = async () => {
    setJoining(true);

    if (!(await joinServer(guildId, source))) {
      setJoining(false);
    }
  };

  return { isJoining, join: () => void join() };
};
