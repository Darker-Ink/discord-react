import type { AddedProgram, DesktopGames, KnownGame, RunningProgram } from '@discord/core';
import type { ProcessFinder } from '@desktop/preload/voice/desktopSource';
import type { GameFinder, ModuleProgram } from './module';

const SECOND = 1000;

/** Discord's module doesn't look for anything without these. */
const ignore = () => {};

const toRunningProgram = (program: ModuleProgram, ids: string[]): RunningProgram => ({
  pid: program.pid,
  gameId: ids[(program.id ?? 0) - 1] ?? null,
  name: program.gameName ?? program.name,
  exePath: program.exePath,
  cmdLine: program.cmdLine,
  lastFocused: program.lastFocused ? program.lastFocused * SECOND : null,
  isLauncher: program.isLauncher ?? false,
  isHidden: program.hidden,
  distributor: program.distributor || null,
});

const toOverride = ({ gameId, name, exePath, cmdLine }: AddedProgram) => ({
  name,
  exePath,
  cmdLine,
  lastFocused: 0,
  add: true as const,
  gameId: gameId ?? undefined,
  gameName: name,
});

/** Discord's module knows which programs are open. It counts the games, so their ids stay here. */
export const createGames = (getFinder: () => (GameFinder & ProcessFinder) | null): DesktopGames => {
  let ids: string[] = [];

  return {
    getWindowProcess: (sourceId) => {
      const [, handle] = sourceId.split(':');

      return getFinder()?.getPidFromWindowHandle?.(handle) ?? null;
    },

    watch: (games: KnownGame[], onChange) => {
      const finder = getFinder();

      if (!finder) {
        return;
      }

      ids = games.map(({ id }) => id);

      // Linux has no such function.
      if (process.platform !== 'win32') {
        finder.setProcessObserverSteamSkuDetection?.(true);
      }

      finder.setObservedGamesCallback2(
        games.map((game, index) => ({ ...game, id: index + 1, cmdline: game.cmdLine })),
        (programs) => onChange(programs.map((program) => toRunningProgram(program, ids))),
      );

      finder.setGameDetectionCallback?.(ignore);
      finder.setGameDetectionErrorCallback?.(ignore);
    },

    setAdded: (programs) => getFinder()?.setGameCandidateOverrides(programs.map(toOverride)),

    watchOthers: (onChange) => {
      const finder = getFinder();

      if (onChange) {
        finder?.setCandidateGamesCallback((programs) =>
          onChange(programs.map((program) => toRunningProgram(program, ids))),
        );
      } else {
        finder?.setCandidateGamesCallback();
      }
    },
  };
};
