import { Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './NothingFoundBox.module.css';

interface NothingFoundBoxProps {
  title: string;
  children: ReactNode;
}

/** In place of the results. */
export const NothingFoundBox = ({ title, children }: NothingFoundBoxProps) => (
  <div className={styles.box}>
    <Heading variant="heading-xl/semibold" className={styles.title}>
      {title}
    </Heading>

    <Text variant="body-md/normal" color="text-default">
      {children}
    </Text>
  </div>
);
