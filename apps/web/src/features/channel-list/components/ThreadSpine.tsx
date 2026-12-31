import clsx from 'clsx';
import styles from './ThreadSpine.module.css';

const CURVE_FROM_ABOVE = 'M0-6V-4H2C2-2.34 3.34-1 5-1H9C9-1 10-1 10 0S9 1 9 1H5C2.24 1 0-1.24 0-6Z';

interface ThreadSpineProps {
  isFirst: boolean;
  isLast: boolean;
}

/** The part of the line from a channel to its threads that's in the row of one of them. */
export const ThreadSpine = ({ isFirst, isLast }: ThreadSpineProps) => (
  <>
    <span className={clsx(styles.line, isFirst && styles.first, isLast && styles.last)} />

    <svg className={styles.curve} width={10} height={14} viewBox="0 -7 10 14" aria-hidden>
      <path d={CURVE_FROM_ABOVE} fill="currentColor" />
      {!isLast && <path d={CURVE_FROM_ABOVE} fill="currentColor" transform="scale(1 -1)" />}
    </svg>
  </>
);
