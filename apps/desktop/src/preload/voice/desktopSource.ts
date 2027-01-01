import type { NativeDesktopSource } from '@discord/core';
import { release } from 'node:os';
import type { ModuleConnection } from './module';

/** The functions of `discord_utils` that find the program behind a window. Some systems don't have all of them. */
export interface ProcessFinder {
  getPidFromWindowHandle?: (handle: string) => number | null;
  getAudioPid?: (pid: number) => number;
}

/** Null where the module doesn't work. */
export type GetFinder = () => ProcessFinder | null;

/** What a whole screen has in place of a program, and what the user picked where apps can't see it. */
const EVERYTHING = 1;

/** In milliseconds, before another way to capture takes over. */
const STALE_AFTER = { hook: 500, capture: 5000 };

const [major, , build] = release().split('.').map(Number);
const isWindows = process.platform === 'win32';

/** Older ones can't do it, or draw a yellow frame around what's captured. */
const WINDOWS_BUILDS = { soundOfOneApp: 17_763, graphicsCapture: 22_000, newestCapture: 26_100 };

/** From macOS 13 on. */
const canUseScreenCaptureKit = process.platform === 'darwin' && major >= 22;

const canUseGraphicsCapture = isWindows && build >= WINDOWS_BUILDS.graphicsCapture;
const canHearOneApp = isWindows && build >= WINDOWS_BUILDS.soundOfOneApp;

/**
 * Discord puts a hook into games to capture them. That isn't used here, because games with protection against cheats
 * could take it for one.
 */
const CAPTURE_OPTIONS = {
  useVideoHook: false,
  videoHookAllowDx12: false,
  videoHookStaleFrameTimeoutMs: STALE_AFTER.hook,
  useGraphicsCapture: canUseGraphicsCapture,

  useGraphicsCaptureApiLevel: !canUseGraphicsCapture
    ? 0
    : build >= WINDOWS_BUILDS.newestCapture
      ? WINDOWS_BUILDS.newestCapture
      : WINDOWS_BUILDS.graphicsCapture,

  graphicsCaptureStaleFrameTimeoutMs: STALE_AFTER.capture,
  useCaptureDeviceForEncode: isWindows,
  useQuartzCapturer: true,
  allowScreenCaptureKit: canUseScreenCaptureKit,
  hdrCaptureMode: 'never',
};

const findProcess = ({ type, sourceId }: NativeDesktopSource, getFinder: GetFinder) => {
  if (type !== 'window') {
    return EVERYTHING;
  }

  const finder = getFinder();
  const pid = finder?.getPidFromWindowHandle?.(sourceId) ?? 0;

  return pid > 0 && !canHearOneApp ? (finder?.getAudioPid?.(pid) ?? pid) : pid;
};

export const setDesktopSource = (connection: ModuleConnection, source: NativeDesktopSource | null) => {
  if (source) {
    connection.setDesktopSourceWithOptions({ ...source, ...CAPTURE_OPTIONS });
  } else {
    connection.clearDesktopSource();
  }
};

export const setDesktopSound = (
  connection: ModuleConnection,
  source: NativeDesktopSource | null,
  getFinder: GetFinder,
) => {
  connection.setTransportOptions({
    soundsharePid: source ? findProcess(source, getFinder) : 0,
    soundshareEventDriven: true,
    soundshareLoopback: canHearOneApp,
  });
};
