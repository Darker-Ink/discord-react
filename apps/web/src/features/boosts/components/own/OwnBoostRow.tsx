import type { ReactNode } from 'react';
import picture from '@/features/boosts/assets/boost-gem-card.png';
import styles from './OwnBoostRow.module.css';

interface OwnBoostRowProps {
  children: ReactNode;

  /** At the end of the row. */
  menu?: ReactNode;
}

export const OwnBoostRow = ({ children, menu }: OwnBoostRowProps) => (
  <div className={styles.row}>
    <div className={styles.details}>
      <img className={styles.picture} src={picture} alt="" />
      {children}
    </div>

    {menu}
  </div>
);
