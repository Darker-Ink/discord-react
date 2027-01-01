import clsx from 'clsx';
import styles from './RadioDot.module.css';

export const RadioDot = ({ isChecked }: { isChecked: boolean }) => (
  <svg className={clsx(styles.radio, isChecked && styles.checked)} viewBox="0 0 24 24" aria-hidden>
    <circle className={styles.ring} cx="12" cy="12" r="12" strokeWidth="2" />
    {isChecked && <circle className={styles.dot} cx="12" cy="12" r="5" />}
  </svg>
);
