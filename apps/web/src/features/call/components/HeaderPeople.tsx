import type { ReactNode } from 'react';
import { Heading, ScrollerThin } from 'discord-mana';
import styles from './HeaderPeople.module.css';

interface HeaderPeopleProps {
  title: string;
  children: ReactNode;
}

/** A small list under a button of the header. */
export const HeaderPeople = ({ title, children }: HeaderPeopleProps) => (
  <div className={styles.popout} role="dialog" aria-label={title}>
    <Heading className={styles.title} variant="body-sm/medium">
      {title}
    </Heading>

    <ScrollerThin className={styles.scroller}>{children}</ScrollerThin>
  </div>
);
