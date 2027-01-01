import { UnreadRank, type UnreadEntry } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { hasAnyModalOpen, InboxIcon, isMac, MessageDivider, Spinner } from 'discord-mana';
import { Fragment, useEffect, useLayoutEffect } from 'react';
import { useLoadNearEnd } from '@/features/inbox/hooks/useLoadNearEnd';
import { useAccountSetting } from '@/shared/hooks/useAccountSetting';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { EmptyInbox } from './EmptyInbox';
import { InboxList } from './InboxList';
import { Tutorial } from './Tutorial';
import { UnreadCard } from './UnreadCard';
import styles from './UnreadsTab.module.css';

/** The next ones load long before the user gets there. */
const LOAD_DISTANCE = 2000;

const DIVIDERS: Partial<Record<number, typeof t.UNREADS_OLD_CHANNELS_DIVIDER>> = {
  [UnreadRank.VeryOld]: t.UNREADS_OLD_CHANNELS_DIVIDER,
  [UnreadRank.Silent]: t.UNREADS_NO_NOTIFICATIONS_DIVIDER,
};

const loadMore = () => void client.inbox.loadMoreUnreads();

const isTyping = () => document.activeElement?.matches('input, textarea, [contenteditable="true"]') ?? false;

/** Undo brings back the last one that was marked as read, and scrolls to it. */
const useUndo = () => {
  useEffect(() => {
    const onKeyDown = async ({ key, ctrlKey, metaKey, shiftKey, altKey }: KeyboardEvent) => {
      const isUndo = key === 'z' && (isMac() ? metaKey : ctrlKey) && !shiftKey && !altKey;

      if (isUndo && !hasAnyModalOpen() && !isTyping()) {
        const id = await client.inbox.undoReadUnread();

        document.querySelector(`[data-unread-id="${id}"]`)?.scrollIntoView({ block: 'nearest' });
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);
};

const renderDivider = (entry: UnreadEntry, previous: UnreadEntry | undefined) => {
  const label = DIVIDERS[entry.rank];

  return (
    label &&
    entry.isShown &&
    entry.rank !== previous?.rank && (
      <MessageDivider className={styles.divider} contentClassName={styles.dividerText}>
        {intl.string(label)}
      </MessageDivider>
    )
  );
};

/** Everything with new messages, and what's in there. */
export const UnreadsTab = () => {
  const { entries, status } = useClientStore('unreadInbox', (state) => state);
  const isTutorialRead = useAccountSetting('isInboxTutorialRead');
  const { ref, onScroll } = useLoadNearEnd(loadMore, LOAD_DISTANCE);

  useLayoutEffect(() => client.inbox.openUnreads(), []);

  useUndo();

  // There may still be space for the next one.
  useEffect(() => {
    if (status === 'more') {
      onScroll();
    }
  }, [entries, status, onScroll]);

  if (status === 'done' && entries.length === 0) {
    return (
      <EmptyInbox icon={InboxIcon} title={intl.string(t.UNREADS_EMPTY_STATE_HEADER)}>
        {intl.string(isMac() ? t.UNREADS_EMPTY_STATE_TIP_MAC : t.UNREADS_EMPTY_STATE_TIP)}
      </EmptyInbox>
    );
  }

  return (
    <InboxList id="inbox-unreads" ref={ref} onScroll={status === 'done' ? undefined : onScroll}>
      {!isTutorialRead && <Tutorial />}

      {entries.map((entry, index) => (
        <Fragment key={entry.id}>
          {renderDivider(entry, entries[index - 1])}
          {entry.isShown && <UnreadCard entry={entry} />}
        </Fragment>
      ))}

      {status !== 'done' && (
        <div className={styles.spinner}>
          <Spinner />
        </div>
      )}
    </InboxList>
  );
};
