import type { Message } from '@discord/core';
import { MessageLine } from '@/shared/components/MessageLine';
import styles from './LastMessage.module.css';
import { Person } from './Person';

/** One line of a message, with who wrote it. */
export const LastMessage = ({ message, guildId }: { message: Message; guildId: string }) => (
  <>
    <Person user={message.author} guildId={guildId} />
    {':\u00a0'}
    <MessageLine message={message} className={styles.content} iconClassName={styles.icon} />
  </>
);
