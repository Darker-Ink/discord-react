import type { ReactNode } from 'react';
import styles from './NoPickerResults.module.css';

interface NoPickerResultsProps {
  text: string;

  /** Other things to look for. */
  children?: ReactNode;
}

/** When a search in a picker found nothing. */
export const NoPickerResults = ({ text, children }: NoPickerResultsProps) => (
  <div className={styles.empty}>
    <div>{text}</div>
    {children}
  </div>
);
