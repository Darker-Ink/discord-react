import type { RunningProgram } from '@discord/core';
import { registeredGames } from '@discord/settings';
import { useEffect, useState } from 'react';
import { findRegistered } from '@/features/games/lib/registeredGames';

/** Open programs that aren't taken for a game, for the user to choose from. */
export const useOtherPrograms = () => {
  const [programs, setPrograms] = useState<RunningProgram[]>([]);

  registeredGames.use('list');

  useEffect(() => {
    const games = window.desktop?.native?.games;

    games?.watchOthers(setPrograms);

    return () => games?.watchOthers(null);
  }, []);

  return programs.filter((program) => {
    return (program.isHidden || program.gameId === null) && !findRegistered(program)?.isAdded;
  });
};
