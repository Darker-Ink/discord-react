import styles from './ListDivider.module.css';

export const ListDivider = ({ height }: { height: number }) => (
  <li className={styles.divider} style={{ height }} role="presentation">
    <div className={styles.line} />
  </li>
);
