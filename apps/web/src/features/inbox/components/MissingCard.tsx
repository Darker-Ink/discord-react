import { CircleErrorIcon, Heading, tokens } from 'discord-mana';
import type { ReactNode } from 'react';
import { InboxCard } from './InboxCard';
import styles from './MissingCard.module.css';

interface MissingCardProps {
  children: string;
  button: ReactNode;
}

/** For a message that's gone, or whose channel is. */
export const MissingCard = ({ children, button }: MissingCardProps) => (
  <InboxCard className={styles.card}>
    <div className={styles.icon}>
      <CircleErrorIcon size="xxs" color={tokens.colors.INTERACTIVE_TEXT_ACTIVE} />
    </div>

    <Heading className={styles.text} variant="body-md/semibold" color="text-default">
      {children}
    </Heading>

    {button}
  </InboxCard>
);
