import styles from './ListPlaceholder.module.css';

const ROW_COUNT = 10;
const ROW_HEIGHT = 44;
const AVATAR_RADIUS = 16;

/** Rows without anyone in them, for a list that's empty. They fade out. */
export const ListPlaceholder = () => (
  <svg className={styles.placeholder} width={184} height={428} aria-hidden>
    {Array.from({ length: ROW_COUNT }, (_, index) => (
      <g key={index} opacity={1 - index / ROW_COUNT} transform={`translate(0 ${index * ROW_HEIGHT})`}>
        <circle cx={AVATAR_RADIUS} cy={AVATAR_RADIUS} r={AVATAR_RADIUS} />
        <rect x={40} y={6} width={144} height={20} rx={10} />
      </g>
    ))}
  </svg>
);
