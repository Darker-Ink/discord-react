import type { NativeVoice } from '@discord/core';
import { ipcRenderer } from 'electron';
import { mkdirSync } from 'node:fs';
import { release } from 'node:os';
import { SYSTEM_CHANNELS } from '@desktop/system/channels';
import type { ProcessFinder } from './desktopSource';
import { listDevices } from './devices';
import type { ModuleCodec, VoiceModule } from './module';
import { createVideoPorts } from './videos';
import { wrapConnection } from './wrapConnection';

/** In decibels. */
const NO_INPUT_THRESHOLD = -100;

/** One bit of what the module says about someone who speaks. */
const SPEAKING_VOICE = 1;

/** Writes no log. They can have addresses in them. */
const NO_LOG = -1;

/** macOS 13, the first where Macs with their own chips send H265 well. */
const FIRST_MAC_WITH_H265 = 22;

/** For trying calls without a microphone or camera, as JSON. They're options of the module's `initialize`. */
const getTestOptions = () => JSON.parse(process.env.INKCORD_VOICE_OPTIONS ?? '{}') as Record<string, unknown>;

/** Starts Discord's voice module, and gives the page what calls need of it. */
export const createVoice = (voice: VoiceModule, finder: ProcessFinder | null, dataFolder: string): NativeVoice => {
  const isWindows = process.platform === 'win32';
  const videos = createVideoPorts(voice);
  const { DegradationPreference: preferences } = voice;

  mkdirSync(dataFolder, { recursive: true });
  voice.setImageDataAllocator((width, height) => new ImageData(width, height));

  voice.initialize({
    audioSubsystem: isWindows ? 'experimental' : 'standard',
    logLevel: NO_LOG,
    dataDirectory: dataFolder,
    offloadAdmControls: true,
    asyncVideoInputDeviceInit: isWindows,
    ...getTestOptions(),
  });

  voice.setNoInputThreshold(NO_INPUT_THRESHOLD);

  voice.setTransportOptions({
    builtInEchoCancellation: true,
    bypassSystemProcessing: true,
    idleJitterBufferFlush: true,
    ducking: false,
  });

  return {
    encryptionVersion: voice.SupportedSecureFramesProtocolVersion,

    canEncodeH265:
      process.platform !== 'darwin' || (process.arch === 'arm64' && parseInt(release(), 10) >= FIRST_MAC_WITH_H265),

    degradation: {
      camera: preferences.BALANCED,
      screen: preferences.MAINTAIN_FRAMERATE,
      source: preferences.MAINTAIN_FRAMERATE_AND_RESOLUTION,
    },

    askForAccess: (kind) => ipcRenderer.invoke(SYSTEM_CHANNELS.askForAccess, kind),
    setOptions: (options) => voice.setTransportOptions(options),
    listDevices: () => listDevices(voice),
    onDevicesChange: (run) => voice.setDeviceChangeCallback(() => run()),
    setInputDevice: (id) => voice.setInputDevice(id),
    setOutputDevice: (id) => voice.setOutputDevice(id),
    setCamera: (id) => voice.setVideoInputDevice(id),
    setInputVolume: (volume) => voice.setInputVolume(volume),
    setOutputVolume: (volume) => voice.setOutputVolume(volume),
    setLoopback: (isOn, options) => voice.setLoopback(isOn, options),

    setLevelListener: (listener) => {
      voice.setOnVoiceCallback((level, speaking) => listener?.(level, (speaking & SPEAKING_VOICE) !== 0));
      voice.setEmitVADLevel2(listener !== null);
    },

    pickSource: (kind) =>
      new Promise((resolve) => {
        const cancel = () => resolve(false);

        voice.setNativeScreenSharePickerCallbacks(() => resolve(true), cancel, cancel);
        voice.setNativeDesktopVideoSourcePickerActive(true);
        voice.presentNativeScreenSharePicker(kind);
      }),

    releasePicked: () => {
      voice.releaseNativeDesktopVideoSourcePickerStream();
      voice.setNativeDesktopVideoSourcePickerActive(false);
    },

    getCodecs: () =>
      new Promise((resolve) => {
        voice.getCodecCapabilities((codecs) => {
          resolve((JSON.parse(codecs) as ModuleCodec[]).map(({ codec, ...can }) => ({ name: codec, ...can })));
        });
      }),

    connect: (userId, options, onConnect) => {
      return wrapConnection(new voice.VoiceConnection(userId, options, onConnect), finder);
    },

    openVideo: videos.open,
    closeVideo: videos.close,
  };
};
