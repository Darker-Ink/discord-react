import { captureFrame } from './captureFrame';
import { canChooseOutput, createSound } from './createSound';
import type { ScreenOptions, VoiceBrowser, VoiceDevice, VoiceDeviceKind } from './types';

const DEVICE_KINDS: Record<MediaDeviceKind, VoiceDeviceKind> = {
  audioinput: 'input',
  audiooutput: 'output',
  videoinput: 'camera',
};

const getScreenConstraints = ({ width, height, frameRate }: Omit<ScreenOptions, 'hasSound'>) => ({
  width: { max: width },
  height: { max: height },
  frameRate: { max: frameRate },
});

/** Null where there are no calls, like in Node or on a page without HTTPS. */
export const createVoiceBrowser = (): VoiceBrowser | null => {
  if (typeof RTCPeerConnection === 'undefined' || !globalThis.navigator?.mediaDevices) {
    return null;
  }

  const { mediaDevices } = navigator;
  const sound = createSound();

  return {
    isFirefox: navigator.userAgent.includes('Firefox/'),
    canChooseOutput: canChooseOutput(),
    canShareScreen: 'getDisplayMedia' in mediaDevices,

    isReload: () => {
      const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];

      return entry?.type === 'reload';
    },

    createPeer: (options) => new RTCPeerConnection(options),
    createStream: (track) => new MediaStream([track]),

    openMicrophone: async (audio) => (await mediaDevices.getUserMedia({ audio })).getAudioTracks()[0],
    openCamera: async (video) => (await mediaDevices.getUserMedia({ video })).getVideoTracks()[0],

    openScreen: async ({ hasSound, ...size }) => {
      const stream = await mediaDevices.getDisplayMedia({
        audio: hasSound && { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        video: getScreenConstraints(size),
      });

      const [audio = null] = stream.getAudioTracks();

      return { video: stream.getVideoTracks()[0], audio };
    },

    resizeScreen: (track, size) => track.applyConstraints(getScreenConstraints(size)),

    ...sound,

    listDevices: async () => {
      const devices = await mediaDevices.enumerateDevices();

      return devices.map(({ deviceId, kind, label }): VoiceDevice => {
        return { id: deviceId, kind: DEVICE_KINDS[kind], name: label };
      });
    },

    onDevicesChange: (run) => mediaDevices.addEventListener('devicechange', run),

    isVisible: () => document.visibilityState === 'visible',
    onVisibilityChange: (run) => document.addEventListener('visibilitychange', run),

    captureFrame,
  };
};
