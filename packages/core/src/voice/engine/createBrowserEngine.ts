import type { ActionContext } from '@core/actions/context';
import type { VoiceInputMode } from '@core/types';
import { applyInputProfile } from '@core/voice/inputProfile';
import type { VoiceBrowser } from '@core/voice/browser';
import type { EncryptionLibrary } from '@core/voice/e2ee/types';
import { getCameraConstraints } from '@core/voice/media/cameraConstraints';
import { createMediaConnection } from '@core/voice/media/createMediaConnection';
import { getMicrophoneConstraints } from '@core/voice/media/createMicrophone';
import { createSource } from '@core/voice/media/createSource';
import type { LocalSource } from '@core/voice/media/types';
import { CAMERA_FORMAT } from '@core/voice/media/videoQuality';
import { createLocalMedia } from './createLocalMedia';
import { openScreen } from './createScreen';
import type { ConnectWith, VoiceEngine } from './types';

/** How often a test says how loud the microphone is, in milliseconds. */
const LEVEL_INTERVAL = 20;

const SPEAKING_DELAYS: Record<VoiceInputMode, number> = { 'voice-activity': 5, 'push-to-talk': 0 };

/** In decibels. Nothing is quieter. */
const SILENCE = -100;

/** Calls through the browser's own WebRTC. */
export const createBrowserEngine = (context: ActionContext, browser: VoiceBrowser): VoiceEngine => {
  const { stores, loadEncryption } = context;
  const { source, microphone, updateMute } = createLocalMedia(context, browser);
  const getSettings = () => applyInputProfile(stores.voiceSettings.getState().settings);

  let library: EncryptionLibrary | null = null;

  const createConnect = (from: LocalSource): ConnectWith => {
    return (environment, options) => createMediaConnection({ browser, source: from, library }, environment, options);
  };

  return {
    microphone,
    updateMute,

    loadEncryption: async () => {
      library ??= (await loadEncryption?.()) ?? null;

      return library?.maxVersion ?? 0;
    },

    canShareScreen: browser.canShareScreen,
    hasAutomaticThreshold: false,
    getSpeakingDelay: () => SPEAKING_DELAYS[getSettings().inputMode],
    connectVoice: createConnect(source),
    connectViewer: createConnect(createSource(CAMERA_FORMAT).source),

    openScreen: async (settings, onEnd) => {
      const { source: screen, ...controls } = await openScreen(browser, settings, onEnd);

      return { ...controls, connect: createConnect(screen) };
    },

    listDevices: browser.listDevices,
    onDevicesChange: browser.onDevicesChange,

    testMicrophone: async ({ isHeard, onLevel }) => {
      const settings = getSettings();
      const track = await browser.openMicrophone(await getMicrophoneConstraints(browser, settings));
      const meter = browser.createMeter(track);
      const player = isHeard ? browser.createPlayer(track, () => undefined) : null;

      const timer = setInterval(() => {
        const level = Math.max(meter.getPeak(), SILENCE);

        onLevel(level, level > getSettings().threshold);
      }, LEVEL_INTERVAL);

      player?.setDevice(settings.outputDeviceId);

      return () => {
        clearInterval(timer);
        meter.destroy();
        player?.destroy();
        track.stop();
      };
    },

    previewCamera: async () => {
      const track = await browser.openCamera(getCameraConstraints(getSettings()));

      return { stream: browser.createStream(track), stop: () => track.stop() };
    },

    allowSound: browser.allowSound,
  };
};
