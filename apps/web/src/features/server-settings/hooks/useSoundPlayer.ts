import { useEffect, useRef, useState } from 'react';
import type { SoundSelection } from '@/features/server-settings/lib/audio';

/** Volume sliders go by how loud it sounds, audio elements by the size of the wave. */
const toAmplitude = (volume: number) => volume ** 2.8;

/** Plays the selected part. Put `audioRef` on an audio element. */
export const useSoundPlayer = ({ start, end }: SoundSelection, volume: number) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  /** In seconds. */
  const [position, setPosition] = useState(0);

  const stop = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
  };

  const play = () => {
    const audio = audioRef.current;

    if (audio) {
      audio.currentTime = position >= end || position < start ? start : position;
      audio.volume = toAmplitude(volume);
      setIsPlaying(true);

      audio.play().catch(() => setIsPlaying(false));
    }
  };

  const seek = (seconds: number) => {
    stop();
    setPosition(seconds);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = toAmplitude(volume);
    }
  }, [volume]);

  // The element's own events are too far apart to move the playhead smoothly.
  useEffect(() => {
    const audio = audioRef.current;

    if (!isPlaying || !audio) {
      return;
    }

    let frame = 0;

    const update = () => {
      if (audio.ended || audio.currentTime >= end) {
        audio.pause();
        setIsPlaying(false);
        setPosition(start);
      } else {
        setPosition(audio.currentTime);
        frame = requestAnimationFrame(update);
      }
    };

    frame = requestAnimationFrame(update);

    return () => cancelAnimationFrame(frame);
  }, [isPlaying, start, end]);

  return { audioRef, isPlaying, position, stop, seek, toggle: isPlaying ? stop : play };
};
