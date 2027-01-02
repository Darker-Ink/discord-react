import type { ActionContext } from '@core/actions/context';
import type { VoiceBrowser } from '@core/voice/browser';
import type { ConnectWith, Screen, ScreenSettings, VoiceEngine } from '@core/voice/engine/types';
import { CAMERA_FORMAT } from '@core/voice/media/videoQuality';
import { canDecodeH265 } from './canDecodeH265';
import { createNativeConnection } from './createNativeConnection';
import { createNativeMicrophone } from './createNativeMicrophone';
import { createNativeSource, type NativeSource, type NativeSourceState } from './createNativeSource';
import { createNativeVideos } from './createVideos';
import { getProcessingOptions, SCREEN_INPUT_OPTIONS } from './inputOptions';
import { PICKED_SOURCE, type NativeVoice } from './types';

/** Someone who watches a stream sends nothing. A screen has sound, but nobody's voice. */
const NOTHING: NativeSourceState = {
  isMuted: true,
  isKeyHeld: false,
  isPriorityKeyHeld: false,
  input: SCREEN_INPUT_OPTIONS,
  isVideoOn: false,
  format: CAMERA_FORMAT,
  desktop: null,
  device: null,
  hasSound: false,
};

/** `window:<id>:<number>`, and `screen:` for a whole one. */
const readChoice = ({ choice }: ScreenSettings) => {
  if (!choice) {
    return null;
  }

  if ('picks' in choice) {
    return PICKED_SOURCE;
  }

  const [type, sourceId] = choice.id.split(':');

  return { type, sourceId };
};

const toSourceState = (settings: ScreenSettings): Partial<NativeSourceState> => ({
  isVideoOn: true,
  format: settings.format,
  desktop: readChoice(settings),
  device: settings.device ?? null,
  hasSound: settings.hasSound,
});

/** Calls through Discord's own voice module. */
export const createNativeEngine = (context: ActionContext, browser: VoiceBrowser, voice: NativeVoice): VoiceEngine => {
  const { source, microphone, updateMute, getSettings } = createNativeMicrophone(context, voice);
  const videos = createNativeVideos(voice);
  let decodesH265 = false;

  void canDecodeH265().then((isFast) => {
    decodesH265 = isFast;
  });

  const createConnect = (from: NativeSource, onEnd?: () => void): ConnectWith => {
    return (environment, options) => {
      return createNativeConnection(
        { voice, videos, source: from, onEnd, canDecodeH265: decodesH265 },
        environment,
        options,
      );
    };
  };

  /** Throws what a browser does when the user changes their mind. */
  const pick = async ({ choice }: ScreenSettings) => {
    if (choice && 'picks' in choice && !(await voice.pickSource(choice.picks))) {
      throw new DOMException('Nothing was picked', 'NotAllowedError');
    }
  };

  const openScreen = async (settings: ScreenSettings, onEnd: () => void): Promise<Screen> => {
    await pick(settings);

    const screen = createNativeSource({ ...NOTHING, ...toSourceState(settings) });

    return {
      connect: createConnect(screen, onEnd),
      getVideo: () => null,

      stop: () => {
        if (screen.get().desktop === PICKED_SOURCE) {
          voice.releasePicked();
        }

        screen.set({ isVideoOn: false, desktop: null, device: null });
      },

      change: async (next) => {
        await pick(next);
        screen.set(toSourceState(next));
      },

      canHaveSound: () => screen.get().desktop !== null || Boolean(screen.get().device?.microphoneId),
      update: async ({ format, hasSound }) => screen.set({ format, hasSound }),
    };
  };

  return {
    microphone,
    updateMute,
    loadEncryption: async () => voice.encryptionVersion,
    canShareScreen: true,
    hasAutomaticThreshold: true,

    // The module adds the sound before a word by itself.
    getSpeakingDelay: () => 0,

    connectVoice: createConnect(source),
    connectViewer: createConnect(createNativeSource(NOTHING)),
    openScreen,
    listDevices: voice.listDevices,
    onDevicesChange: voice.onDevicesChange,

    testMicrophone: async ({ isHeard, onLevel }) => {
      const stop = microphone.watchLevel(onLevel);

      if (isHeard) {
        voice.setLoopback(true, getProcessingOptions(getSettings()));
      }

      return () => {
        if (isHeard) {
          voice.setLoopback(false, getProcessingOptions(getSettings()));
        }

        stop();
      };
    },

    previewCamera: async () => {
      // The module's names for cameras are its own, but what they're called is the same everywhere.
      const { cameraDeviceId } = getSettings();
      const chosen = (await voice.listDevices()).find(({ id }) => id === cameraDeviceId);
      const same = (await browser.listDevices()).find(({ kind, name }) => kind === 'camera' && name === chosen?.name);

      const track = await browser.openCamera({
        width: CAMERA_FORMAT.width,
        ...(same && { deviceId: { exact: same.id } }),
      });

      return { stream: browser.createStream(track), stop: () => track.stop() };
    },

    allowSound: async () => undefined,
  };
};
