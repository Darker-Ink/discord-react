import type { RtcPing } from '@discord/core';
import { intl } from '@discord/i18n';
import { useEffect, useState } from 'react';
import { getMinutes, getScaleStep, samplePings } from '@/features/voice/lib/pingGraph';
import styles from './PingGraph.module.css';

/** A second for each pixel. */
const WIDTH = 258;

const HEIGHT = 80;

/** Without the times below it. */
const PLOT_HEIGHT = 65;

const LABEL_HEIGHT = 11;
const LABEL_END = WIDTH - 2;

/** The ping of the last minutes, for developers. */
export const PingGraph = ({ pings }: { pings: RtcPing[] }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);

    return () => clearInterval(timer);
  }, []);

  const values = samplePings(pings, WIDTH, now);
  const step = getScaleStep(Math.max(...values));
  const toY = (value: number) => PLOT_HEIGHT - 1 - (value / (step * 2)) * (PLOT_HEIGHT - 2);
  const minutes = getMinutes(WIDTH, now).filter(({ x }) => x < WIDTH - 30);

  return (
    <div className={styles.graph}>
      <svg width={WIDTH} height={HEIGHT} aria-hidden>
        {minutes.map(({ time, x }) => (
          <line key={time} className={styles.grid} x1={x} x2={x} y1={0} y2={PLOT_HEIGHT} />
        ))}

        <rect className={styles.frame} x={0.5} y={0.5} width={WIDTH - 1} height={PLOT_HEIGHT - 1} />
        <polyline className={styles.line} points={values.map((value, x) => `${x},${toY(value)}`).join(' ')} />

        {[step * 2, step, 0].map((value) => (
          <text
            key={value}
            className={styles.label}
            x={LABEL_END}
            y={Math.max(LABEL_HEIGHT, toY(value) - (value === step * 2 ? 0 : 3))}
            textAnchor="end"
          >
            {value}
          </text>
        ))}

        {minutes.map(({ time, x }) => (
          <text key={time} className={styles.label} x={x} y={HEIGHT - 4} textAnchor="middle">
            {intl.data.formatTime(time, { timeStyle: 'short' })}
          </text>
        ))}
      </svg>
    </div>
  );
};
