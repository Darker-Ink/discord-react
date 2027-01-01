import { CircleErrorIcon, Heading, tokens } from 'discord-mana';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { InboxCard } from './InboxCard';
import styles from './MissingCard.module.css';

interface MissingCardProps {
  children: string;
  button: ReactNode;
  className?: string;
}

/** For a message that's gone, or whose channel is. */
export const MissingCard = ({ children, button, className }: MissingCardProps) => (
  <InboxCard className={clsx(styles.card, className)}>
    <div className={styles.icon}>
      <CircleErrorIcon size="xxs" color={tokens.colors.INTERACTIVE_TEXT_ACTIVE} />
    </div>

    <Heading className={styles.text} variant="body-md/semibold" color="text-default">
      {children}
    </Heading>

    {button}
  </InboxCard>
);
