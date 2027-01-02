import { getUserSetting, getUserVolume, type SoundboardSound } from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { getSoundURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';
import { toSliderValue } from '@/shared/lib/volumeScale';

interface PlayingState {
  /** How often each sound is playing in the user's call, by its id. */
  sounds: Record<string, number>;

  /** How many sounds of each person are playing. */
  users: Record<string, number>;
}

export const playing = createStore<PlayingState>()(() => ({ sounds: {}, users: {} }));

let preview: HTMLAudioElement | null = null;

const play = (soundId: string, volume: number) => {
  const { settings } = client.stores.userSettings.getState();
  const { outputVolume, outputDeviceId } = client.stores.voiceSettings.getState().settings;
  const soundboardVolume = toSliderValue(getUserSetting(settings, 'soundboard').volume) / 100;
  const audio = new Audio(getSoundURL(soundId));

  audio.volume = Math.min(volume * soundboardVolume * Math.min(outputVolume / 100, 1), 1);

  if (outputDeviceId && 'setSinkId' in audio) {
    // A device that's gone. The usual one is fine.
    audio.setSinkId(outputDeviceId).catch(() => undefined);
  }

  const end = new Promise<void>((resolve) => {
    audio.addEventListener('ended', () => resolve(), { once: true });
    audio.addEventListener('pause', () => resolve(), { once: true });
    audio.addEventListener('error', () => resolve(), { once: true });

    // Browsers don't allow it before the first click on the page.
    audio.play().catch(() => resolve());
  });

  return { audio, end };
};

const addTo = (counts: Record<string, number>, key: string, change: number) => ({
  ...counts,
  [key]: (counts[key] ?? 0) + change,
});

const count = (soundId: string, userId: string, change: 1 | -1) => {
  playing.setState(({ sounds, users }) => ({
    sounds: addTo(sounds, soundId, change),
    users: addTo(users, userId, change),
  }));
};

const playForUser = async (soundId: string, volume: number, userId: string) => {
  const { end } = play(soundId, volume);

  count(soundId, userId, 1);
  await end;
  count(soundId, userId, -1);
};

const stopPreview = () => {
  preview?.pause();
  preview = null;
};

/** Only for the user. */
export const previewSound = ({ sound_id: soundId, volume }: SoundboardSound) => {
  stopPreview();
  preview = play(soundId, volume).audio;
};

/** Something that the user plays for others. They don't wait for the server to hear it themselves. */
export const playOwnSound = ({ sound_id: soundId, volume }: SoundboardSound) => {
  const { userId } = client.stores.ownVoice.getState();

  if (userId) {
    void playForUser(soundId, volume, userId);
  }
};

/** For everyone in the user's voice channel or call. */
export const playSound = (channelId: string, sound: SoundboardSound) => {
  stopPreview();
  client.settings.recordUse('sound', sound.sound_id);
  playOwnSound(sound);

  // Others don't hear it then. The user can press it again.
  client.expressions.playSound(channelId, sound).catch(() => undefined);
};

/** Plays what others in the call play. Call it once. */
export const startSoundboard = () => {
  client.subscribe('VOICE_CHANNEL_EFFECT_SEND', (effect) => {
    const { channelId, userId, selfDeaf } = client.stores.ownVoice.getState();

    if (effect.sound_id === undefined || effect.channel_id !== channelId || effect.user_id === userId || selfDeaf) {
      return;
    }

    if (!getUserVolume(client.stores.userSettings.getState().settings, 'voice', effect.user_id).isSoundboardMuted) {
      void playForUser(String(effect.sound_id), effect.sound_volume ?? 1, effect.user_id);
    }
  });
};
