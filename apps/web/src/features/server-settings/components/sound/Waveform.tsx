import { useMemo } from 'react';
import { getPeaks } from '@/features/server-settings/lib/audio';
import styles from './Waveform.module.css';

const BARS = 120;
const BAR_WIDTH = 0.6;

const drawBar = (peak: number, index: number) => `M${index} ${(1 - peak) / 2}h${BAR_WIDTH}v${peak}h${-BAR_WIDTH}z`;

/** How loud a sound is over time. It fills its container. */
export const Waveform = ({ audio }: { audio: AudioBuffer }) => {
  const path = useMemo(() => getPeaks(audio, BARS).map(drawBar).join(''), [audio]);

  return (
    <svg className={styles.waveform} viewBox={`0 0 ${BARS} 1`} preserveAspectRatio="none" aria-hidden>
      <path d={path} />
    </svg>
  );
};
