import type { UnreadEntry } from '@discord/core';
import { useEffect } from 'react';
import { jump } from '@/features/inbox/lib/jump';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { ChannelCardHeader } from './ChannelCardHeader';
import { CollapseButton } from './CollapseButton';
import { Collapsible } from './Collapsible';
import { MarkReadButton } from './MarkReadButton';
import { NotificationsButton } from './NotificationsButton';
import styles from './UnreadChannel.module.css';
import { UnreadMessages } from './UnreadMessages';
import { UnreadPosts } from './UnreadPosts';

/** A channel, forum or conversation with what's new in it. */
export const UnreadChannel = ({ entry }: { entry: UnreadEntry }) => {
  const { id, type, isCollapsed, messages } = entry;
  const channel = useChannel(id);
  const toggle = () => client.inbox.toggleUnread(entry);
  const canCollapse = type !== 'restricted';
  const isEmpty = type === 'messages' && entry.isLoaded && !entry.hasFailed && !isCollapsed && messages.length === 0;

  useEffect(() => {
    if (isEmpty) {
      void client.inbox.dropUnread(entry);
    }
  }, [isEmpty, entry]);

  if (!channel) {
    return null;
  }

  return (
    <>
      <ChannelCardHeader
        itemId={`header-${id}`}
        channel={channel}
        mentionCount={entry.mentionCount}
        isLowImportance={entry.isLowImportance}
        isCollapsed={isCollapsed}
        onToggle={canCollapse ? toggle : undefined}
        onOpen={(event) => jump(id, event, type === 'messages' ? messages[0]?.id : undefined)}
        buttons={
          <>
            <NotificationsButton channel={channel} />
            <MarkReadButton entry={entry} />
          </>
        }
        toggle={
          canCollapse ? (
            <CollapseButton isCollapsed={isCollapsed} onClick={toggle} />
          ) : (
            <div className={styles.noToggle} />
          )
        }
      />

      <Collapsible isCollapsed={isCollapsed}>
        {type === 'messages' && <UnreadMessages entry={entry} channel={channel} />}
        {type === 'posts' && <UnreadPosts entry={entry} forum={channel} />}
      </Collapsible>
    </>
  );
};
