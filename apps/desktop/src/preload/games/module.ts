/** A program as the module tells about it. */
export interface ModuleProgram {
  pid: number;

  /** The number of the game in the list that it got. */
  id?: number;

  name: string;
  gameName?: string;
  exePath: string;
  cmdLine: string;

  /** In seconds. Zero when it never was in front. */
  lastFocused: number;

  hidden: boolean;
  isLauncher?: boolean;
  distributor?: string;
}

interface ModuleGame {
  id: number;
  name: string;
  executables: string[];
  cmdline: string | null;
  cmdLine: string | null;
  thirdPartySkus: unknown[];
}

interface ModuleOverride {
  name: string;
  exePath: string;
  cmdLine: string;
  lastFocused: number;
  add: true;
  gameId: string | undefined;
  gameName: string;
}

/** The functions of `discord_utils` that find running games. */
export interface GameFinder {
  setObservedGamesCallback2: (games: ModuleGame[], onChange: (programs: ModuleProgram[]) => void) => void;
  setGameDetectionErrorCallback?: (onError: () => void) => void;
  setGameDetectionCallback?: (onDetect: () => void) => void;
  setProcessObserverSteamSkuDetection?: (isOn: boolean) => void;
  setCandidateGamesCallback: (onChange?: (programs: ModuleProgram[]) => void) => void;
  setGameCandidateOverrides: (programs: ModuleOverride[]) => void;
}
