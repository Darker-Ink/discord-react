import type { ReactNode } from 'react';
import { Heading } from 'discord-mana';
import styles from './SetupStep.module.css';

interface SetupStepProps {
  image: ReactNode;
  title: string;
  children: ReactNode;
}

/** An image with a title and text next to it. */
export const SetupStep = ({ image, title, children }: SetupStepProps) => (
  <section className={styles.step}>
    <div className={styles.image}>{image}</div>

    <div className={styles.content}>
      <Heading variant="heading-xs/semibold">{title}</Heading>
      {children}
    </div>
  </section>
);
