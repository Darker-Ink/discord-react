import { Permissions, type Message } from '@discord-react/core';
import { Button, IconButton, XSmallIcon } from 'discord-mana';
import { StaticMessage, togglePin } from '@/features/messages';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './PinnedMessage.module.css';

interface PinnedMessageProps {
  message: Message;
  onJump: () => void;
}

export const PinnedMessage = ({ message, onJump }: PinnedMessageProps) => {
  const canUnpin = usePermissions(message.channel_id).can(Permissions.PinMessages);

  return (
    <div className={styles.card} role="listitem">
      <StaticMessage message={message} />

      <div className={styles.buttons}>
        <div className={styles.button}>
          <Button variant="secondary" size="sm" text="Jump" onClick={onJump} />
        </div>

        {canUnpin && (
          <div className={styles.button}>
            <IconButton
              variant="secondary"
              size="sm"
              icon={XSmallIcon}
              aria-label="Unpin Message"
              onClick={(event) => togglePin({ ...message, pinned: true }, event)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
