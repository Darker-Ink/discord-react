import { useEffect, useState } from 'react';
import type { MicrophoneTest } from '@discord/core';
import { SILENCE } from '@/features/voice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

interface LevelOptions {
  isOn: boolean;

  /** Plays it back to the user. */
  isHeard: boolean;

  /** In milliseconds, before the microphone opens. */
  delay?: number;
}

/** How loud the microphone is, in decibels, while it's on. Opens it again when it's another one or is used differently. */
export const useMicrophoneLevel = ({ isOn, isHeard, delay = 0 }: LevelOptions) => {
  const [level, setLevel] = useState(SILENCE);

  const setup = useClientStore('voiceSettings', ({ settings }) =>
    [
      settings.inputProfile,
      settings.inputDeviceId,
      settings.outputDeviceId,
      settings.echoCancellation,
      settings.noiseSuppression,
      settings.automaticGainControl,
    ].join(),
  );

  useEffect(() => {
    if (!isOn) {
      return;
    }

    let test: MicrophoneTest | null = null;
    let isGone = false;

    const open = async () => {
      // Without permission it stays silent.
      test = await client.voice.testMicrophone(setLevel, { isHeard }).catch(() => null);

      if (isGone) {
        test?.stop();
      }
    };

    const timer = setTimeout(() => void open(), delay);

    return () => {
      isGone = true;
      clearTimeout(timer);
      test?.stop();
      setLevel(SILENCE);
    };
  }, [isOn, isHeard, delay, setup]);

  return level;
};
