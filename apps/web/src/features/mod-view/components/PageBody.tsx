import clsx from 'clsx';
import { ScrollerThin } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './PageBody.module.css';

interface PageBodyProps {
  isSpacious?: boolean;
  children: ReactNode;
}

export const PageBody = ({ isSpacious = false, children }: PageBodyProps) => (
  <ScrollerThin className={clsx(styles.body, isSpacious && styles.spacious)}>{children}</ScrollerThin>
);
