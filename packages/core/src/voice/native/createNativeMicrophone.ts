import type { ActionContext } from '@core/actions/context';
import { isEqual } from '@core/lib';
import type { LevelListener, VoiceSettings } from '@core/types';
import type { Microphone } from '@core/voice/engine/types';
import { applyInputProfile } from '@core/voice/inputProfile';
import { CAMERA_FORMAT } from '@core/voice/media/videoQuality';
import { isVoiceMuted } from '@core/voice/ownMute';
import { createNativeSource } from './createNativeSource';
import { getInputOptions, getProcessingOptions } from './inputOptions';
import type { NativeVoice } from './types';

/** The module's names for the usual device and for none. */
const DEFAULT_DEVICE = 'default';
const NO_DEVICE = 'disabled';

const PERCENT = 100;

/** In decibels. Nothing is quieter. */
const SILENCE = -100;

/** The user's voice and camera. The module opens and closes them itself, and only has to know the settings. */
export const createNativeMicrophone = (context: ActionContext, voice: NativeVoice) => {
  const { dispatcher, stores, permissions } = context;
  const getSettings = () => applyInputProfile(stores.voiceSettings.getState().settings);
  const levelListeners = new Set<LevelListener>();

  let isMuteKeyHeld = false;
  let isCameraWanted = false;

  const isMuted = () => isMuteKeyHeld || stores.ownVoice.getState().isServerMuted || isVoiceMuted(stores, permissions);

  const isVideoOn = () => {
    const { selfVideo, channelId } = stores.ownVoice.getState();

    return selfVideo && channelId !== null;
  };

  const source = createNativeSource({
    isMuted: isMuted(),
    isKeyHeld: false,
    isPriorityKeyHeld: false,
    input: getInputOptions(getSettings()),
    isVideoOn: false,
    format: CAMERA_FORMAT,
    desktop: null,
    device: null,
    hasSound: true,
  });

  const updateMute = () => {
    if (isMuted() !== source.get().isMuted) {
      source.set({ isMuted: isMuted() });
    }
  };

  /** Cameras have no usual one, so without a choice it's the first. */
  const openCamera = async () => {
    const isAllowed = await voice.askForAccess('camera');
    const { cameraDeviceId } = getSettings();
    const cameras = (await voice.listDevices()).filter(({ kind }) => kind === 'camera');
    const camera = cameras.find(({ id }) => id === cameraDeviceId) ?? cameras[0];

    const error = camera ? null : 'not-found';

    dispatcher.dispatch('VOICE_CAPTURE_CHANGE', { kind: 'camera', error: isAllowed ? error : 'denied' });

    if (!isAllowed || !camera) {
      dispatcher.dispatch('VOICE_SELF_UPDATE', { selfVideo: false });
    } else if (isVideoOn()) {
      voice.setCamera(camera.id);
      source.set({ isVideoOn: true });
    }
  };

  const updateCamera = () => {
    if (isVideoOn() === isCameraWanted) {
      return;
    }

    isCameraWanted = isVideoOn();

    if (isCameraWanted) {
      void openCamera();
    } else {
      voice.setCamera(NO_DEVICE);
      source.set({ isVideoOn: false });
    }
  };

  /** Without old settings, everything is new. */
  const applySettings = (settings: VoiceSettings, old: VoiceSettings | null) => {
    if (settings.inputDeviceId !== old?.inputDeviceId) {
      voice.setInputDevice(settings.inputDeviceId ?? DEFAULT_DEVICE);
    }

    if (settings.outputDeviceId !== old?.outputDeviceId) {
      voice.setOutputDevice(settings.outputDeviceId ?? DEFAULT_DEVICE);
    }

    if (settings.inputVolume !== old?.inputVolume) {
      voice.setInputVolume(settings.inputVolume / PERCENT);
    }

    if (settings.outputVolume !== old?.outputVolume) {
      voice.setOutputVolume(settings.outputVolume / PERCENT);
    }

    if (settings.cameraDeviceId !== old?.cameraDeviceId && isCameraWanted) {
      void openCamera();
    }

    if (!old || !isEqual(getProcessingOptions(settings), getProcessingOptions(old))) {
      voice.setOptions(getProcessingOptions(settings));
    }

    if (old && !isEqual(getInputOptions(settings), getInputOptions(old))) {
      source.set({ input: getInputOptions(settings) });
    }
  };

  const updateLevels = () => {
    const isWatched = levelListeners.size > 0;

    voice.setLevelListener(
      isWatched
        ? (level, isSpeaking) => levelListeners.forEach((listener) => listener(Math.max(level, SILENCE), isSpeaking))
        : null,
    );
  };

  applySettings(getSettings(), null);

  stores.ownVoice.subscribe(() => {
    updateMute();
    updateCamera();
  });

  stores.voiceSettings.subscribe((state, old) => {
    updateMute();

    if (state.settings !== old.settings) {
      applySettings(applyInputProfile(state.settings), applyInputProfile(old.settings));
    }
  });

  const microphone: Microphone = {
    setActive: () => undefined,

    request: async () => {
      const isAllowed = await voice.askForAccess('microphone');

      dispatcher.dispatch('VOICE_CAPTURE_CHANGE', { kind: 'microphone', error: isAllowed ? null : 'denied' });
    },

    watchLevel: (onLevel) => {
      levelListeners.add(onLevel);
      updateLevels();

      return () => {
        levelListeners.delete(onLevel);
        updateLevels();
      };
    },

    setMuteKeyHeld: (isHeld) => {
      isMuteKeyHeld = isHeld;
      updateMute();
    },

    setKeyHeld: (isKeyHeld) => source.set({ isKeyHeld }),
    setPriorityKeyHeld: (isPriorityKeyHeld) => source.set({ isPriorityKeyHeld }),
  };

  return { source, microphone, updateMute, getSettings };
};
