import type { RtcPing } from '@discord/core';
import styles from './PingGraph.module.css';

const WIDTH = 258;
const HEIGHT = 80;

/** In milliseconds, so that a good connection is a calm line. */
const MIN_SCALE = 50;

/** How the ping changed, for developers. */
export const PingGraph = ({ pings }: { pings: RtcPing[] }) => {
  const max = Math.max(MIN_SCALE, ...pings.map(({ value }) => value));
  const start = pings[0]?.time ?? 0;
  const duration = Math.max(1, (pings.at(-1)?.time ?? 0) - start);

  const points = pings.map(({ time, value }) => {
    return `${((time - start) / duration) * WIDTH},${HEIGHT - 1 - (value / max) * (HEIGHT - 2)}`;
  });

  return (
    <div className={styles.graph}>
      <svg width={WIDTH} height={HEIGHT} aria-hidden>
        <line className={styles.grid} x1={0} x2={WIDTH} y1={HEIGHT / 2} y2={HEIGHT / 2} />

        <text className={styles.label} x={WIDTH - 4} y={12} textAnchor="end">
          {max.toFixed(0)}
        </text>

        <text className={styles.label} x={WIDTH - 4} y={HEIGHT / 2 - 4} textAnchor="end">
          {(max / 2).toFixed(0)}
        </text>

        <polyline className={styles.line} points={points.join(' ')} />
      </svg>
    </div>
  );
};
