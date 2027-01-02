import { Permissions, type Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, FocusRing, IconButton, useListItem, XSmallIcon } from 'discord-mana';
import type { KeyboardEvent } from 'react';
import { StaticMessage, togglePin } from '@/features/messages';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './PinnedMessage.module.css';

interface PinnedMessageProps {
  message: Message;
  onJump: () => void;
}

export const PinnedMessage = ({ message, onJump }: PinnedMessageProps) => {
  const canUnpin = usePermissions(message.channel_id).can(Permissions.PinMessages);

  const itemProps = useListItem(message.id);

  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) {
      event.preventDefault();
      onJump();
    }
  };

  return (
    <div className={styles.card}>
      <FocusRing>
        <div {...itemProps} role="article" onKeyDown={onKeyDown}>
          <StaticMessage message={message} />
        </div>
      </FocusRing>

      <div className={styles.buttons}>
        <div className={styles.button}>
          <Button variant="secondary" size="sm" text={intl.string(t.JUMP)} onClick={onJump} />
        </div>

        {canUnpin && (
          <div className={styles.button}>
            <IconButton
              variant="secondary"
              size="sm"
              icon={XSmallIcon}
              aria-label={intl.string(t.UNPIN_MESSAGE)}
              onClick={(event) => togglePin({ ...message, pinned: true }, event)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
