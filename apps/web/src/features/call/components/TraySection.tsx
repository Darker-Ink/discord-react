import type { ReactNode } from 'react';
import styles from './TraySection.module.css';

/** Buttons under a call that belong together. */
export const TraySection = ({ children }: { children: ReactNode }) => <div className={styles.section}>{children}</div>;
