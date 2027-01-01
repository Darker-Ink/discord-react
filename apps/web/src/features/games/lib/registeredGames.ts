import type { RunningProgram } from '@discord/core';
import { registeredGames, type RegisteredGame } from '@discord/settings';

/** What makes two games the same one. */
export const getGameKey = ({ exePath, name }: Pick<RegisteredGame, 'exePath' | 'name'>) => `${exePath}:${name}`;

const isSame = (first: Pick<RegisteredGame, 'exePath' | 'name'>, second: typeof first) => {
  return getGameKey(first) === getGameKey(second);
};

export const findRegistered = (program: RunningProgram) => {
  return registeredGames.get('list').find((game) => isSame(game, program));
};

const save = (list: RegisteredGame[]) => {
  registeredGames.set(
    'list',
    list.toSorted((first, second) => (second.lastPlayed ?? 0) - (first.lastPlayed ?? 0)),
  );
};

const toRegistered = ({ gameId, name, exePath, cmdLine, lastFocused }: RunningProgram): RegisteredGame => ({
  id: gameId,
  name,
  exePath,
  cmdLine,
  lastPlayed: lastFocused,
  isAdded: false,
  isDetected: true,
});

/** The same game can be somewhere else after it was installed again. */
const isMatch = (game: RegisteredGame, program: RunningProgram) => {
  return game.name === program.name || (game.id !== null && game.id === program.gameId);
};

/** Remembers which games were open, and when. */
export const rememberGames = (programs: RunningProgram[]) => {
  if (programs.length === 0) {
    return;
  }

  const list = registeredGames.get('list');
  const isKnown = (program: RunningProgram) => list.some((game) => isMatch(game, program));

  const updated = list.map((game) => {
    const program = programs.find((running) => isMatch(game, running));

    return program ? { ...game, lastPlayed: program.lastFocused ?? game.lastPlayed } : game;
  });

  save([...updated, ...programs.filter((program) => !isKnown(program)).map(toRegistered)]);
};

export const addGame = (program: RunningProgram) => {
  const game = { ...toRegistered(program), lastPlayed: program.lastFocused ?? Date.now(), isAdded: true };

  save([...registeredGames.get('list').filter((other) => !isSame(other, game)), game]);
};

const changeGame = (game: RegisteredGame, changes: Partial<RegisteredGame>) => {
  save(registeredGames.get('list').map((other) => (isSame(other, game) ? { ...other, ...changes } : other)));
};

export const renameGame = (game: RegisteredGame, name: string) => changeGame(game, { name, isAdded: true });

export const toggleDetection = (game: RegisteredGame) => changeGame(game, { isDetected: !game.isDetected });

export const removeGame = (game: RegisteredGame) => {
  save(registeredGames.get('list').filter((other) => !isSame(other, game)));
};
