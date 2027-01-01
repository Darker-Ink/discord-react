import type { ReactNode } from 'react';
import styles from './ConnectGrid.module.css';

/** Plain connect buttons on a modal. */
export const ConnectGrid = ({ children }: { children: ReactNode }) => <div className={styles.grid}>{children}</div>;
