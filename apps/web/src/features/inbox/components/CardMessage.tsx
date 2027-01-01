import type { Channel, Message } from '@discord/core';
import { MessageActionsContext } from 'discord-mana';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { StaticMessage } from '@/features/messages';
import { jump } from '@/features/inbox/lib/jump';
import { useNavigation } from '@/shared/hooks/useNavigation';
import styles from './CardMessage.module.css';

interface CardMessageProps {
  channel: Channel;
  message: Message;

  /** In place of the text. */
  children?: ReactNode;

  className?: string;
}

/** The only message of a card. */
export const CardMessage = ({ channel, message, children, className }: CardMessageProps) => {
  const actions = useNavigation(channel.id, (messageId) => jump(channel.id, {}, messageId));

  return (
    <MessageActionsContext.Provider value={actions}>
      <div className={clsx(styles.message, className)}>
        <StaticMessage message={message} hasReactions>
          {children}
        </StaticMessage>
      </div>
    </MessageActionsContext.Provider>
  );
};
