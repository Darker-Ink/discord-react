import styles from './Gap.module.css';

interface GapProps {
  height: number;
  hasLine: boolean;
}

/** Space between parts of the list. */
export const Gap = ({ height, hasLine }: GapProps) => (
  <li className={styles.gap} style={{ height }} role="presentation">
    {hasLine && <div className={styles.line} />}
  </li>
);
