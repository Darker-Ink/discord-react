import clsx from 'clsx';
import { memo } from 'react';
import { MentionBadge } from '@/shared/components/MentionBadge';
import { ListRow } from '@/shared/components/ListRow';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useChannelPath } from '@/features/channel-list/lib/listPlace';
import type { ThreadItem } from '@/features/channel-list/lib/listItems';
import { getRowLabel } from '@/features/channel-list/lib/rowLabel';
import { ChannelName } from './ChannelName';
import styles from './ChannelRow.module.css';
import { ThreadMenu } from './ThreadMenu';
import rowStyles from './ThreadRow.module.css';
import { ThreadSpine } from './ThreadSpine';

interface ThreadRowProps extends ThreadItem {
  isSelected: boolean;
  height: number;
}

export const ThreadRow = memo(
  ({
    channel,
    isFirst,
    isLast,
    isSelected,
    isUnread,
    isMuted,
    hasQuietUnread,
    mentionCount,
    isLowImportance,
    height,
  }: ThreadRowProps) => {
    const getPath = useChannelPath();
    const name = channel.name ?? '';

    const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
      <ThreadMenu thread={channel} onClose={onClose} />
    ));

    return (
      <>
        <ListRow
          id={channel.id}
          className={clsx(
            rowStyles.row,
            isSelected && styles.selected,
            isUnread && !isMuted && styles.unread,
            isMuted && !isSelected && styles.muted,
          )}
          href={getPath(channel)}
          label={getRowLabel({ channel, isUnread, mentionCount })}
          height={height}
          isSelected={isSelected}
          isUnread={isUnread}
          isMuted={isMuted}
          hasQuietUnread={hasQuietUnread && !isSelected}
          onContextMenu={openContextMenu}
          leading={<ThreadSpine isFirst={isFirst} isLast={isLast} />}
          trailing={
            mentionCount > 0 && (
              <MentionBadge
                className={rowStyles.badge}
                count={mentionCount}
                isLowImportance={isLowImportance}
                aria-hidden
              />
            )
          }
        >
          <ChannelName name={name} isThread />
        </ListRow>

        {contextMenu}
      </>
    );
  },
);

ThreadRow.displayName = 'ThreadRow';
