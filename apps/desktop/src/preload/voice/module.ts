import type {
  NativeConnection,
  NativeConnectionOptions,
  NativeConnectListener,
  NativeOptions,
  NativeVoice,
} from '@discord/core';

export interface ModuleDevice {
  guid: string;
  name: string;
}

export interface ModuleCodec {
  codec: string;
  encode: boolean;
  decode: boolean;
}

/** A connection with the functions that the app does more for than passing them on. */
export interface ModuleConnection extends Omit<
  NativeConnection,
  'setDesktopSource' | 'setDesktopSound' | 'setDevices'
> {
  getFilteredStats: (filter: number, onStats: (stats: string) => void) => void;
  setDesktopSourceWithOptions: (options: NativeOptions) => void;
  clearDesktopSource: () => void;
  setGoLiveDevices: (devices: NativeOptions) => void;
  clearGoLiveDevices: () => void;
}

/** What's in `discord_voice.node` and used here. */
export interface VoiceModule extends Pick<
  NativeVoice,
  'setInputDevice' | 'setOutputDevice' | 'setInputVolume' | 'setOutputVolume' | 'setLoopback'
> {
  SupportedSecureFramesProtocolVersion: number;
  DegradationPreference: Record<'MAINTAIN_FRAMERATE' | 'MAINTAIN_FRAMERATE_AND_RESOLUTION' | 'BALANCED', number>;

  VoiceConnection: new (
    userId: string,
    options: NativeConnectionOptions,
    onConnect: NativeConnectListener,
  ) => ModuleConnection;

  initialize: (options: NativeOptions) => void;
  setTransportOptions: (options: NativeOptions) => void;
  setImageDataAllocator: (create: (width: number, height: number) => ImageData) => void;

  setNoInputThreshold: (decibels: number) => void;
  setOnVoiceCallback: (onVoice: (level: number, speaking: number) => void) => void;
  setEmitVADLevel2: (isOn: boolean) => void;

  getInputDevices: (onDevices: (devices: ModuleDevice[]) => void) => void;
  getOutputDevices: (onDevices: (devices: ModuleDevice[]) => void) => void;
  getVideoInputDevices: (onDevices: (devices: ModuleDevice[]) => void) => void;

  /** Lets the window of the system show. */
  setNativeDesktopVideoSourcePickerActive: (isActive: boolean) => void;

  presentNativeScreenSharePicker: (kind: string) => void;
  setNativeScreenSharePickerCallbacks: (onPick: () => void, onCancel: () => void, onError: () => void) => void;
  releaseNativeDesktopVideoSourcePickerStream: () => void;
  setDeviceChangeCallback: (onChange: () => void) => void;
  setVideoInputDevice: (id: string) => void;

  /** A list as JSON. */
  getCodecCapabilities: (onCodecs: (codecs: string) => void) => void;

  /** Only the id stops it. */
  setVideoOutputSink: (id: string, onFrame?: (frame: ImageData) => void, isBuffered?: boolean) => void;

  /** The next picture can come. */
  signalVideoOutputSinkReady: (id: string) => void;
}
