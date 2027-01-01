import type { UnreadEntry } from '@discord/core';
import clsx from 'clsx';
import { useEffect } from 'react';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { client } from '@/shared/lib/client';
import { InboxCard } from './InboxCard';
import { UnreadChannel } from './UnreadChannel';
import { UnreadEvents } from './UnreadEvents';
import styles from './UnreadCard.module.css';

/** It folds up when it's marked as read. */
export const UnreadCard = ({ entry }: { entry: UnreadEntry }) => {
  const { id, type, isRead } = entry;
  const isReduced = useReducedMotion();

  useEffect(() => {
    if (isRead && isReduced) {
      client.inbox.removeUnread(id);
    }
  }, [isRead, isReduced, id]);

  return (
    <div
      className={clsx(styles.place, isRead && styles.leaving)}
      data-unread-id={id}
      onTransitionEnd={({ target, currentTarget, propertyName }) => {
        if (isRead && target === currentTarget && propertyName === 'grid-template-rows') {
          client.inbox.removeUnread(id);
        }
      }}
    >
      <InboxCard className={styles.card}>
        {type === 'events' ? <UnreadEvents entry={entry} /> : <UnreadChannel entry={entry} />}
      </InboxCard>
    </div>
  );
};
