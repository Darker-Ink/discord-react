import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, FocusRing, MessageType, SystemMessage, Text, useListItem, XSmallIcon } from 'discord-mana';
import type { KeyboardEvent } from 'react';
import { jump } from '@/features/inbox/lib/jump';
import { getHiddenReason, StaticMessage } from '@/features/messages';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './UnreadMessage.module.css';

const FOCUS_OFFSET = { left: 4, right: -12 };

interface UnreadMessageProps {
  message: Message;
  isGroupStart: boolean;
}

const HiddenMessage = ({ reason }: { reason: 'blocked' | 'ignored' }) => (
  <SystemMessage iconNode={<XSmallIcon color="currentColor" className={styles.hiddenIcon} />}>
    <div className={styles.hiddenText}>
      {intl.format(reason === 'blocked' ? t.BLOCKED_MESSAGE_COUNT : t.IGNORED_MESSAGE_COUNT, { count: 1 })}
    </div>
  </SystemMessage>
);

export const UnreadMessage = ({ message, isGroupStart }: UnreadMessageProps) => {
  const { id, channel_id: channelId, type } = message;
  const itemProps = useListItem(id);
  const hiddenReason = useClientStore('relationships', (state) => getHiddenReason(state, message));

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) {
      event.preventDefault();
      jump(channelId, event, id);
    } else if (event.key === 'ArrowLeft') {
      event.currentTarget.closest('[data-unread-id]')?.querySelector<HTMLElement>('[role="listitem"]')?.focus();
    }
  };

  return (
    <FocusRing offset={FOCUS_OFFSET}>
      <div {...itemProps} className={styles.message} onKeyDown={onKeyDown}>
        {type !== MessageType.ThreadCreated && (
          <Clickable className={styles.jump} onClick={(event) => jump(channelId, event, id)}>
            <Text variant="body-xs/medium" color="currentColor">
              {intl.string(t.JUMP)}
            </Text>
          </Clickable>
        )}

        {hiddenReason ? (
          <HiddenMessage reason={hiddenReason} />
        ) : (
          <StaticMessage message={message} isGroupStart={isGroupStart} hasReactions canAddReactions />
        )}
      </div>
    </FocusRing>
  );
};
