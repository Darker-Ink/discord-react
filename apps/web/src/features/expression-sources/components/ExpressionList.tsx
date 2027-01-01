import type { ReactNode } from 'react';
import styles from './ExpressionList.module.css';

/** Small emojis or stickers, six in a row. */
export const ExpressionList = ({ children }: { children: ReactNode }) => <div className={styles.list}>{children}</div>;
