import type { Message } from '@discord/core';
import { MessageListItem } from 'discord-mana';
import { useLocation } from 'wouter';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { JumpButton } from '@/shared/components/JumpButton';
import { getNearestPath } from '@/shared/lib/routes';
import { StaticMessage } from './StaticMessage';
import styles from './ThreadStarter.module.css';

interface ThreadStarterProps {
  /** The first one in the thread, which only points to the other. */
  message: Message;

  /** The one that the thread was made from. */
  original: Message;
}

/** The message that a thread was made from, above the thread's own. */
export const ThreadStarter = ({ message, original }: ThreadStarterProps) => {
  const { guildId } = useMessageContext();
  const [, navigate] = useLocation();

  return (
    <MessageListItem message={message}>
      <div className={styles.starter}>
        <JumpButton
          className={styles.jump}
          onClick={() => navigate(getNearestPath(guildId, original.channel_id, original.id))}
        />

        <StaticMessage message={original} hasThread={false} />
      </div>
    </MessageListItem>
  );
};
