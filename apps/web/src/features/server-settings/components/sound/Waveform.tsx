import { useMemo } from 'react';
import { getWaveform, type SoundSelection } from '@/features/server-settings/lib/audio';
import styles from './Waveform.module.css';

interface WaveformProps {
  audio: AudioBuffer;
  bars: number;

  /** What to draw of the sound. */
  part: SoundSelection;
}

const BAR_WIDTH = 0.5;

const drawBar = (height: number, index: number) => {
  return `M${index + BAR_WIDTH} ${(1 - height) / 2}h${BAR_WIDTH}v${height}h${-BAR_WIDTH}z`;
};

/** How loud a sound is over time. It fills its container. */
export const Waveform = ({ audio, bars, part: { start, end } }: WaveformProps) => {
  const path = useMemo(() => getWaveform(audio, bars, { start, end }).map(drawBar).join(''), [audio, bars, start, end]);

  return (
    <svg className={styles.waveform} viewBox={`0 0 ${bars} 1`} preserveAspectRatio="none" aria-hidden>
      <path d={path} />
    </svg>
  );
};
