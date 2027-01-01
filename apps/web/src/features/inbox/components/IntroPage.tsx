import { Heading, Text, type ImageGraphic } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './IntroPage.module.css';

interface IntroPageProps {
  artwork: ImageGraphic;
  title: string;
  body: ReactNode;

  /** What it will look like. */
  children: ReactNode;
}

/** Explains a tab while there's nothing in it. */
export const IntroPage = ({ artwork, title, body, children }: IntroPageProps) => (
  <div className={styles.page}>
    <img className={styles.picture} src={artwork.src} alt="" />

    <Heading className={styles.title} variant="heading-xl/semibold" color="text-default">
      {title}
    </Heading>

    <Text className={styles.body} variant="body-sm/medium" color="text-subtle">
      {body}
    </Text>

    <div className={styles.demo} aria-hidden>
      {children}
    </div>
  </div>
);
