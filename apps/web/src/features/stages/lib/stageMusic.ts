import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { ChannelType } from '@discord/core';
import waitingMusic from '@/features/stages/assets/stage-waiting.mp3';
import { client } from '@/shared/lib/client';

interface StageMusicState {
  /** The user doesn't want it while they wait. Kept for the next time. */
  isMuted: boolean;

  /** The user turned it on although someone speaks, until they go to another channel. */
  isForced: boolean;
}

/** It's only there to fill the silence, so it plays at a quarter of the volume that the user chose. */
const VOLUME = 0.25;

const store = createStore<StageMusicState>()(
  persist((): StageMusicState => ({ isMuted: false, isForced: false }), {
    name: 'discord-react:stage-music',
    storage: createJSONStorage(() => localStorage),
    partialize: ({ isMuted }) => ({ isMuted }),
  }),
);

export const setStageMusicMuted = (isMuted: boolean) => store.setState({ isMuted, isForced: false });

export const setStageMusicForced = (isForced: boolean) => store.setState({ isForced });

/** Whether nothing happens yet in the stage that the user is in: nobody started it, and nobody speaks. */
const isWaiting = () => {
  const { ownVoice, stageInstances, voiceStates } = client.stores;
  const { guildId, channelId } = ownVoice.getState();

  if (channelId === null || channelId in stageInstances.getState().stageInstances) {
    return false;
  }

  return !Object.values(voiceStates.getState().voiceStates[guildId ?? ''] ?? {}).some((state) => {
    return state.channel_id === channelId && !state.suppress && !state.mute && !state.self_mute;
  });
};

const shouldPlay = () => {
  const { channels, ownVoice } = client.stores;
  const { channelId, selfDeaf } = ownVoice.getState();
  const { isMuted, isForced } = store.getState();
  const isStage = channels.getState().channels[channelId ?? '']?.type === ChannelType.GuildStageVoice;

  return isStage && !selfDeaf && (isForced || (!isMuted && isWaiting()));
};

/** What the button for the music shows, and what a click on it changes. */
export const useStageMusic = (isStageWaiting: boolean) => {
  const { isMuted, isForced } = useStore(store);

  return isStageWaiting
    ? { isPlaying: !isMuted, toggle: () => setStageMusicMuted(!isMuted) }
    : { isPlaying: isForced, toggle: () => setStageMusicForced(!isForced) };
};

/** Plays music in a stage that nobody started yet. Call it once. */
export const startStageMusic = () => {
  const { ownVoice, stageInstances, voiceSettings, voiceStates } = client.stores;
  let audio: HTMLAudioElement | null = null;

  const setVolume = () => {
    if (audio) {
      audio.volume = Math.min((voiceSettings.getState().settings.outputVolume / 100) * VOLUME, 1);
    }
  };

  const update = () => {
    const isOn = shouldPlay();

    if (!isOn) {
      audio?.pause();
    } else if (!audio) {
      audio = new Audio(waitingMusic);
      audio.loop = true;
      setVolume();
    }

    if (isOn && audio?.paused) {
      // Browsers don't allow it before the first click on the page.
      audio.play().catch(() => undefined);
    }

    if (ownVoice.getState().channelId === null) {
      audio = null;
    }
  };

  client.subscribe('VOICE_CHANNEL_SELECT', () => setStageMusicForced(false));
  voiceSettings.subscribe(setVolume);
  store.subscribe(update);
  [ownVoice, stageInstances, voiceStates].forEach((changed) => changed.subscribe(update));
};
