import { intl, t } from '@discord-react/intl';
import { Clickable, DenyIcon, EyeSlashIcon, SystemMessage } from 'discord-mana';
import clsx from 'clsx';
import { memo, useState } from 'react';
import type { HiddenItem } from '@/features/messages/lib/buildStream';
import styles from './HiddenMessages.module.css';
import { MessageRow } from './MessageRow';

interface HiddenMessagesProps {
  item: HiddenItem;

  /** Opens when this message is in it. */
  jumpId: string | null;

  flashKey?: number;
}

/** "3 blocked messages", which can be opened. */
export const HiddenMessages = memo(({ item, jumpId, flashKey }: HiddenMessagesProps) => {
  const { messages, reason } = item;
  const [isOpenedByUser, setIsOpenedByUser] = useState<boolean>();
  const isOpen = isOpenedByUser ?? messages.some(({ message }) => message.id === jumpId);
  const summary = reason === 'blocked' ? t.BLOCKED_MESSAGE_COUNT : t.IGNORED_MESSAGE_COUNT;
  const Icon = reason === 'blocked' ? DenyIcon : EyeSlashIcon;

  return (
    <li className={clsx(styles.group, isOpen && styles.open)}>
      <div className={styles.summary}>
        <SystemMessage
          iconNode={<Icon size="custom" width={16} height={16} color="currentColor" className={styles.icon} />}
        >
          <div className={styles.text}>
            {intl.format(summary, { count: messages.length })}
            {' — '}

            <Clickable
              tag="span"
              className={styles.toggle}
              aria-expanded={isOpen}
              onClick={() => setIsOpenedByUser(!isOpen)}
            >
              {intl.string(isOpen ? t.HIDE : t.SHOW)}
            </Clickable>
          </div>
        </SystemMessage>
      </div>

      {isOpen && (
        <ol className={styles.messages}>
          {messages.map(({ key, message, isGroupStart }) => (
            <MessageRow
              key={key}
              message={message}
              isGroupStart={isGroupStart}
              flashKey={message.id === jumpId ? flashKey : undefined}
            />
          ))}
        </ol>
      )}
    </li>
  );
});

HiddenMessages.displayName = 'HiddenMessages';
