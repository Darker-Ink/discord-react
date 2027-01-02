import { Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './ChatBlocker.module.css';

interface ChatBlockerProps {
  /** In front of the text. */
  image?: string;

  message: ReactNode;
  subtitle?: string;

  /** What the user can do about it. */
  action?: ReactNode;
}

/** Takes the place of the input when nothing can be sent. */
export const ChatBlocker = ({ image, message, subtitle, action }: ChatBlockerProps) => (
  <div className={styles.blocker}>
    {image && <img src={image} alt="" />}

    <div className={styles.text}>
      <Heading variant="heading-sm/semibold" lineClamp={2}>
        {message}
      </Heading>

      {subtitle && (
        <Text variant="body-xs/normal" color="text-muted">
          {subtitle}
        </Text>
      )}
    </div>

    {action}
  </div>
);
