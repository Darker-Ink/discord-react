import type { RunningProgram } from '@discord/core';
import { registeredGames } from '@discord/settings';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';
import { isExcluded, loadExclusions } from './exclusions';
import { loadGameList } from './loadGameList';
import { findRegistered, rememberGames } from './registeredGames';

interface RunningGamesState {
  /** What counts as a game now. */
  running: RunningProgram[];

  /** The one that others see. */
  current: RunningProgram | null;
}

export const runningGames = createStore<RunningGamesState>(() => ({ running: [], current: null }));

/** What the module found last. */
let found: RunningProgram[] = [];

/** When the programs were first seen, by their process id. */
let startTimes = new Map<number, number>();

const isGame = (program: RunningProgram) => {
  const isAdded = findRegistered(program)?.isAdded ?? false;

  return !isExcluded(program) && (!program.isHidden || isAdded);
};

const isShown = (program: RunningProgram) => findRegistered(program)?.isDetected ?? true;

/** The module only knows a new name after a while. */
const withOwnName = (program: RunningProgram): RunningProgram => {
  const added = registeredGames.get('list').find(({ isAdded, exePath }) => isAdded && exePath === program.exePath);

  return added ? { ...program, name: added.name } : program;
};

/** Also after the user changed which games are shown. */
const update = () => {
  const running = found.map(withOwnName).filter(isGame);
  const current = running.find(isShown) ?? null;

  runningGames.setState({ running, current });

  client.games.setRunning(
    current && !current.isLauncher
      ? { applicationId: current.gameId, name: current.name, startedAt: startTimes.get(current.pid) ?? Date.now() }
      : null,
  );
};

const onChange = (programs: RunningProgram[]) => {
  found = programs;
  startTimes = new Map(programs.map(({ pid }) => [pid, startTimes.get(pid) ?? Date.now()]));
  rememberGames(found.map(withOwnName).filter(isGame));
  update();
};

const watch = async () => {
  const games = window.desktop?.native?.games;
  const [list] = await Promise.all([loadGameList(), loadExclusions()]);

  if (!games || !list) {
    return;
  }

  const addOwn = () => {
    games.setAdded(
      registeredGames
        .get('list')
        .filter(({ isAdded }) => isAdded)
        .map(({ id, ...game }) => ({ ...game, gameId: id })),
    );
  };

  games.watch(list, onChange);
  addOwn();

  registeredGames.subscribe('list', () => {
    addOwn();
    update();
  });
};

/** Finds the games that the user plays. Only in the desktop app. */
export const startGames = () => {
  let isWatching = false;

  if (!window.desktop?.native) {
    return;
  }

  client.subscribe('READY', () => {
    if (!isWatching) {
      isWatching = true;
      void watch();
    }
  });
};
