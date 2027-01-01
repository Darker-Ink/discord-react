import type {
  CaptureError,
  RtcConnectionInfo,
  RtcKind,
  StreamSettings,
  VideoQualityInfo,
  VoiceDevice,
  VoiceSettings,
} from '@core/types';

export interface VoiceClientEvents {
  /** The voice channel or call that this device should be in. Null leaves. The camera goes off unless `video` is true. */
  VOICE_CHANNEL_SELECT: { guildId: string | null; channelId: string | null; video?: boolean };

  /** The user muted or deafened themselves, or turned their camera on or off. */
  VOICE_SELF_UPDATE: { selfMute?: boolean; selfDeaf?: boolean; selfVideo?: boolean };

  /** Something about a connection changed. Null when it's gone. Without a stream's key it's the one of the channel. */
  RTC_CONNECTION_CHANGE: { streamKey: string | null; change: Partial<RtcConnectionInfo> | null };

  /** The same user joined on another device, and this one had to leave the channel. Null when it isn't news anymore. */
  VOICE_TAKEN_OVER: { channelId: string | null };

  /** `flags` are from `SpeakingFlags`. */
  RTC_SPEAKING: { kind: RtcKind; userId: string; flags: number };

  /** A camera or a shared screen. Null when it ended. */
  RTC_VIDEO: { streamKey: string | null; userId: string; video: MediaStream | null };

  RTC_VIDEO_QUALITY: { streamKey: string | null; userId: string; quality: VideoQualityInfo };

  /** `platform` is one of `VoicePlatform`. */
  RTC_PLATFORM: { userId: string; platform: number | null };

  VOICE_SETTINGS_CHANGE: Partial<VoiceSettings>;

  VOICE_DEVICES_CHANGE: { devices: VoiceDevice[] };

  /** The microphone or camera couldn't be opened. Null when it works again. */
  VOICE_CAPTURE_CHANGE: { kind: 'microphone' | 'camera'; error: CaptureError | null };

  /** The browser only plays sound after a click. Call `voice.allowSound` in one. */
  VOICE_SOUND_BLOCKED: { isBlocked: boolean };

  /** The user wants to see someone's screen. The others that they watched stop, unless `keepOthers` is true. */
  STREAM_WATCH: { streamKey: string; keepOthers: boolean };

  /** The user shares their own screen. */
  STREAM_START: { streamKey: string };

  STREAM_SETTINGS_CHANGE: Partial<StreamSettings>;

  /** The stream is over for the user, or they don't want to see it anymore. */
  STREAM_CLOSE: { streamKey: string };

  /** Discord didn't answer. */
  STREAM_TIMEOUT: { streamKey: string };

  CALL_SCREEN_CHANGE: { channelId: string; isShown: boolean };

  /** `id` is a user or a stream key. Null shows everyone in the same size. */
  CALL_FOCUS_CHANGE: { channelId: string; id: string | null };

  /** Only the one who speaks is shown, in a small window. */
  CALL_PICTURE_IN_PICTURE_CHANGE: { isOpen: boolean };

  /** The user doesn't want to see someone's camera. */
  CALL_VIDEO_DISABLE: { userId: string; isDisabled: boolean };

  /** The user doesn't want to see their own screen in the call while they share it. */
  CALL_OWN_STREAM_HIDE: { channelId: string; isHidden: boolean };

  STREAM_PREVIEW_REQUEST: { streamKey: string };

  /** `expiresAt` is when it can be loaded again, in milliseconds. Without a `url` it didn't work. */
  STREAM_PREVIEW_LOADED: { streamKey: string; url?: string; expiresAt: number };
}
