import type { SoundboardSound } from '@discord/core';
import { useEffect, useRef } from 'react';
import { useAccountSetting } from '@/shared/hooks/useAccountSetting';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getSoundURL } from '@/shared/lib/cdn';
import { fromSliderValue } from '@/shared/lib/volumeScale';

/** Plays sounds only for the user. One ends the other, and leaving the page ends them all. */
export const usePlaySound = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const { volume: soundboardVolume } = useAccountSetting('soundboard');
  const outputVolume = useClientStore('voiceSettings', ({ settings }) => settings.outputVolume);

  useEffect(() => () => audioRef.current?.pause(), []);

  return ({ sound_id: id, volume }: SoundboardSound) => {
    audioRef.current?.pause();

    const audio = new Audio(getSoundURL(id));

    audio.volume = Math.min(volume * (fromSliderValue(soundboardVolume) / 100) * Math.min(outputVolume / 100, 1), 1);
    audioRef.current = audio;
    audio.play().catch(() => {});
  };
};
