import type { NativeConnection } from '@discord/core';
import { setDesktopSound, setDesktopSource, type ProcessFinder } from './desktopSource';
import type { ModuleConnection } from './module';
import { toListener } from './toListener';

type SharedName = Exclude<keyof NativeConnection & keyof ModuleConnection, 'getStats'>;

/** The ones that the page calls the way they are. */
const SHARED: SharedName[] = [
  'destroy',
  'setTransportOptions',
  'setSelfMute',
  'setPTTActive',
  'mergeUsers',
  'destroyUser',
  'setLocalVolume',
  'setLocalMute',
  'setVideoBroadcast',
  'getEncryptionModes',
  'setPingInterval',
  'setPingCallback',
  'setOnConnectionFailedCallback',
  'setOnSpeakingCallback',
  'setOnVideoCallback',
  'setOnDesktopSourceEnded',
  'setOnSoundshare',
  'setOnSoundshareEnded',
  'prepareSecureFramesTransition',
  'prepareSecureFramesEpoch',
  'executeSecureFramesTransition',
  'updateMLSExternalSender',
  'getMLSKeyPackage',
  'processMLSProposals',
  'prepareMLSCommitTransition',
  'processMLSWelcome',
  'setSecureFramesStateUpdateCallback',
];

/** What's sent and received, and the connection itself. */
const ALL_STATS = 7;

/** Objects of the module can't go to the page, but functions can. */
export const wrapConnection = (connection: ModuleConnection, finder: ProcessFinder | null): NativeConnection => {
  const call = (name: SharedName, args: unknown[]) => {
    const run = connection[name] as (...args: unknown[]) => void;

    run.apply(
      connection,
      args.map((value) => (typeof value === 'function' ? toListener(value as (...args: unknown[]) => void) : value)),
    );
  };

  const shared = Object.fromEntries(SHARED.map((name) => [name, (...args: unknown[]) => call(name, args)])) as Pick<
    NativeConnection,
    SharedName
  >;

  return {
    ...shared,
    getStats: (onStats) => connection.getFilteredStats(ALL_STATS, toListener(onStats as () => void)),
    setDesktopSource: (source) => setDesktopSource(connection, source),
    setDesktopSound: (source) => setDesktopSound(connection, source, finder),
    setDevices: (devices) => (devices ? connection.setGoLiveDevices(devices) : connection.clearGoLiveDevices()),
  };
};
