import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './InboxCard.module.css';

interface InboxCardProps {
  children: ReactNode;
  className?: string;
}

/** The frame around everything in the lists. */
export const InboxCard = ({ children, className }: InboxCardProps) => (
  <div className={clsx(styles.card, className)}>{children}</div>
);
