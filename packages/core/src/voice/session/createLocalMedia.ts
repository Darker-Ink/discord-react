import type { ActionContext } from '@core/actions/context';
import { isEqual } from '@core/lib';
import type { VoiceBrowser } from '@core/voice/browser';
import { applyInputProfile } from '@core/voice/inputProfile';
import { getCameraConstraints } from '@core/voice/media/cameraConstraints';
import { createCapture } from '@core/voice/media/createCapture';
import { createMicrophone } from '@core/voice/media/createMicrophone';
import { createSource } from '@core/voice/media/createSource';
import { CAMERA_FORMAT } from '@core/voice/media/videoQuality';
import { isVoiceMuted } from '@core/voice/ownMute';

/** The user's microphone and camera. They stay open when a connection is made again. */
export const createLocalMedia = ({ dispatcher, stores, permissions }: ActionContext, browser: VoiceBrowser) => {
  const { source, setTracks, setSpeaking } = createSource(CAMERA_FORMAT);
  const getSettings = () => applyInputProfile(stores.voiceSettings.getState().settings);
  let isCameraActive = false;

  const microphone = createMicrophone({
    browser,
    getSettings,
    onTrack: (audio) => setTracks({ audio }),
    onSpeaking: setSpeaking,
    onError: (error) => dispatcher.dispatch('VOICE_CAPTURE_CHANGE', { kind: 'microphone', error }),
  });

  const camera = createCapture({
    open: () => browser.openCamera(getCameraConstraints(getSettings())),

    onTrack: (video) => {
      const { userId } = stores.ownVoice.getState();

      setTracks({ video });

      if (userId) {
        dispatcher.dispatch('RTC_VIDEO', { streamKey: null, userId, video: video && browser.createStream(video) });
      }
    },

    onError: (error) => {
      dispatcher.dispatch('VOICE_CAPTURE_CHANGE', { kind: 'camera', error });

      if (error) {
        dispatcher.dispatch('VOICE_SELF_UPDATE', { selfVideo: false });
      }
    },
  });

  const updateCamera = () => {
    const { selfVideo, channelId } = stores.ownVoice.getState();
    const next = selfVideo && channelId !== null;

    if (next !== isCameraActive) {
      isCameraActive = next;

      if (next) {
        void camera.start();
      } else {
        camera.stop();
      }
    }
  };

  const updateMute = () => {
    microphone.setMuted(stores.ownVoice.getState().isServerMuted || isVoiceMuted(stores, permissions));
  };

  stores.ownVoice.subscribe(() => {
    updateMute();
    updateCamera();
  });

  stores.voiceSettings.subscribe((state, previous) => {
    updateMute();

    if (state.settings === previous.settings) {
      return;
    }

    const settings = applyInputProfile(state.settings);
    const old = applyInputProfile(previous.settings);

    const getProcessing = (from: typeof settings) => [
      from.inputDeviceId,
      from.echoCancellation,
      from.noiseSuppression,
      from.automaticGainControl,
    ];

    if (!isEqual(getProcessing(settings), getProcessing(old))) {
      microphone.reopen();
    } else if (settings.inputMode !== old.inputMode) {
      microphone.updateMode();
    }

    if (settings.inputVolume !== old.inputVolume) {
      microphone.updateVolume();
    }

    if (settings.cameraDeviceId !== old.cameraDeviceId && isCameraActive) {
      void camera.start();
    }
  });

  return {
    source,
    microphone,

    /** Permissions changed. */
    updateMute,
  };
};

export type LocalMedia = ReturnType<typeof createLocalMedia>;
