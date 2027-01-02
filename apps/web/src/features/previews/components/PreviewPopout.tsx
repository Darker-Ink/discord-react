import { Heading, Text } from 'discord-mana';
import { useId, type ReactNode } from 'react';
import styles from './PreviewPopout.module.css';

interface PreviewPopoutProps {
  image: string;
  title: ReactNode;
  text: string;

  /** The buttons. */
  children: ReactNode;
}

/** A picture, a few words and what can be done, next to what it's about. */
export const PreviewPopout = ({ image, title, text, children }: PreviewPopoutProps) => {
  const titleId = useId();

  return (
    <div className={styles.popout} role="dialog" aria-labelledby={titleId}>
      <img className={styles.image} src={image} alt="" />

      <div className={styles.content}>
        <Heading id={titleId} variant="heading-sm/semibold">
          {title}
        </Heading>

        <Text variant="body-sm/normal" color="text-default">
          {text}
        </Text>

        <div className={styles.buttons}>{children}</div>
      </div>
    </div>
  );
};
