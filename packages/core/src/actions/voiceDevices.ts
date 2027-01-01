import { SaveDelay, SECOND } from '@core/constants';
import { getUserVolume, changeSavedVolume, getKindOfVolume, type UserVolume } from '@core/voice/volumes';
import type { RtcKind, VoiceSettings } from '@core/types';
import type { ShownVideo } from '@core/voice/connection/types';
import { getCameraConstraints } from '@core/voice/media/cameraConstraints';
import { applyInputProfile } from '@core/voice/inputProfile';
import { getMicrophoneConstraints } from '@core/voice/media/createMicrophone';
import { DEFAULT_VOICE_SETTINGS } from '@core/stores';
import type { VoiceSession } from '@core/voice/session';
import type { ActionContext } from './context';
import type { SettingsActions } from './settings';

const STORAGE_KEY = 'voice';
const SAVE_DELAY = SECOND / 2;

/** How often a test says how loud the microphone is, in milliseconds. */
const LEVEL_INTERVAL = 20;

/** In decibels. Nothing is quieter. */
const SILENCE = -100;

/** Discord saves a volume soon after the user let go of the slider. */
const VOLUME_DELAY = 2 * SECOND;

interface SavedVoice {
  settings: Partial<VoiceSettings>;
  selfMute: boolean;
  selfDeaf: boolean;
}

export interface MicrophoneTest {
  stop: () => void;
}

export interface CameraPreview {
  stream: MediaStream;
  stop: () => void;
}

/** How the user hears others, and how others hear them. */
export const createVoiceDeviceActions = (
  { dispatcher, stores, storage }: ActionContext,
  session: VoiceSession,
  settings: SettingsActions,
) => {
  let saveTimer: ReturnType<typeof setTimeout> | undefined;

  const save = () => {
    const { selfMute, selfDeaf } = stores.ownVoice.getState();

    saveTimer = undefined;

    storage?.setItem(
      STORAGE_KEY,
      JSON.stringify({ settings: stores.voiceSettings.getState().settings, selfMute, selfDeaf } satisfies SavedVoice),
    );
  };

  const scheduleSave = () => {
    saveTimer ??= setTimeout(save, SAVE_DELAY);
  };

  const load = () => {
    try {
      const saved = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null') as Partial<SavedVoice> | null;

      if (saved) {
        dispatcher.dispatch('VOICE_SETTINGS_CHANGE', saved.settings ?? {});
        dispatcher.dispatch('VOICE_SELF_UPDATE', { selfMute: saved.selfMute, selfDeaf: saved.selfDeaf });
      }
    } catch {
      // Something else wrote it. The usual settings are fine.
    }
  };

  load();
  dispatcher.subscribe('VOICE_SETTINGS_CHANGE', scheduleSave);
  dispatcher.subscribe('VOICE_SELF_UPDATE', scheduleSave);

  const loadDevices = async () => {
    if (session) {
      dispatcher.dispatch('VOICE_DEVICES_CHANGE', { devices: await session.browser.listDevices() });
    }
  };

  let isFollowingDevices = false;

  const changeVolume = (kind: RtcKind, userId: string, change: Partial<UserVolume>, delay: number) => {
    settings.edit(
      'settings',
      'audioContextSettings',
      (section) => changeSavedVolume(section[getKindOfVolume(kind)], kind, userId, change),
      { delay },
    );
  };

  return {
    /** Old browsers can't do calls. */
    isSupported: session !== null,

    /** Browsers on phones can't share a screen. */
    canShareScreen: session?.browser.canShareScreen ?? false,

    /** On this device only. */
    setSettings: (change: Partial<VoiceSettings>) => dispatcher.dispatch('VOICE_SETTINGS_CHANGE', change),

    /**
     * Lists microphones, speakers and cameras. Call it where they're shown. Browsers only tell their names after the user
     * allowed them, so call it again after that.
     */
    loadDevices: async () => {
      if (session && !isFollowingDevices) {
        isFollowingDevices = true;
        session.browser.onDevicesChange(() => void loadDevices());
      }

      await loadDevices();
    },

    /** While the user holds or lets go of their key. */
    setPushToTalkActive: (isActive: boolean) => session?.microphone.setKeyHeld(isActive),

    /** The other way around: others don't hear the user while this is on. */
    setPushToMuteActive: (isActive: boolean) => session?.microphone.setMuteKeyHeld(isActive),

    /**
     * Says how loud the user's microphone is in a call, in decibels from -100 to 0. Returns a function that stops it.
     */
    watchMicrophone: (onLevel: (level: number) => void) => session?.microphone.watchLevel(onLevel) ?? (() => undefined),

    /** Everything as it was at first, and everyone as loud as usual again. */
    resetSettings: () => {
      dispatcher.dispatch('VOICE_SETTINGS_CHANGE', DEFAULT_VOICE_SETTINGS);
      dispatcher.dispatch('VOICE_SELF_UPDATE', { selfMute: false, selfDeaf: false });

      settings.edit('settings', 'audioContextSettings', (section) => {
        section.user = {};
        section.stream = {};
      });
    },

    /**
     * Opens the microphone outside of a call. `onLevel` gets decibels from -100 to 0. Only one with `isHeard` plays it
     * back. Throws when the user doesn't allow it.
     */
    testMicrophone: async (
      onLevel: (level: number) => void,
      { isHeard = true }: { isHeard?: boolean } = {},
    ): Promise<MicrophoneTest | null> => {
      if (!session) {
        return null;
      }

      const { browser } = session;
      const voice = applyInputProfile(stores.voiceSettings.getState().settings);
      const track = await browser.openMicrophone(await getMicrophoneConstraints(browser, voice));
      const meter = browser.createMeter(track);
      const player = isHeard ? browser.createPlayer(track, () => undefined) : null;
      const timer = setInterval(() => onLevel(Math.max(meter.getPeak(), SILENCE)), LEVEL_INTERVAL);

      player?.setDevice(voice.outputDeviceId);

      return {
        stop: () => {
          clearInterval(timer);
          meter.destroy();
          player?.destroy();
          track.stop();
        },
      };
    },

    /** Opens the chosen camera for the user alone, like before they answer a call. Throws when they don't allow it. */
    previewCamera: async (): Promise<CameraPreview | null> => {
      if (!session) {
        return null;
      }

      const { browser } = session;
      const track = await browser.openCamera(getCameraConstraints(stores.voiceSettings.getState().settings));

      return { stream: browser.createStream(track), stop: () => track.stop() };
    },

    /** Call it in a click while `isSoundBlocked` is true. */
    allowSound: async () => session?.allowSound(),

    /** How loud someone is for the user, from the synced settings. `kind` is their voice or the sound of their screen. */
    getVolume: (userId: string, kind: RtcKind = 'voice') => {
      return getUserVolume(stores.userSettings.getState().settings, kind, userId);
    },

    /** In percent. */
    setVolume: (userId: string, volume: number, kind: RtcKind = 'voice') => {
      changeVolume(kind, userId, { volume }, VOLUME_DELAY);
    },

    /** Only the user doesn't hear them anymore. */
    setMuted: (userId: string, isMuted: boolean, kind: RtcKind = 'voice') => {
      changeVolume(kind, userId, { isMuted }, SaveDelay.Rare);
    },

    setSoundboardMuted: (userId: string, isSoundboardMuted: boolean) => {
      changeVolume('voice', userId, { isSoundboardMuted }, SaveDelay.Rare);
    },

    /** The user doesn't want to see someone's camera. */
    setVideoDisabled: (userId: string, isDisabled: boolean) => {
      dispatcher.dispatch('CALL_VIDEO_DISABLE', { userId, isDisabled });
    },

    /** Makes someone or a stream larger than the others. Null shows everyone in the same size. */
    setFocus: (channelId: string, id: string | null) => dispatcher.dispatch('CALL_FOCUS_CHANGE', { channelId, id }),

    /** Call it while a call is shown without its messages, so that it's known who's in it. */
    setCallShown: (channelId: string, isShown: boolean) => {
      dispatcher.dispatch('CALL_SCREEN_CHANGE', { channelId, isShown });
    },

    setPictureInPicture: (isOpen: boolean) => dispatcher.dispatch('CALL_PICTURE_IN_PICTURE_CHANGE', { isOpen }),

    /**
     * Call it when a video is shown, when its size changes, and with null when it's gone. Videos that nobody sees aren't
     * asked for, which saves traffic. Cameras have no stream key.
     */
    setVideoShown: (streamKey: string | null, userId: string, video: ShownVideo | null) => {
      session?.setShown(streamKey, userId, video);
    },
  };
};
