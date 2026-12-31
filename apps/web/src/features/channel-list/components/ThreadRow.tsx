import clsx from 'clsx';
import { NumberBadge } from 'discord-mana';
import { memo } from 'react';
import { ListRow } from '@/shared/components/ListRow';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { getChannelPath } from '@/shared/lib/routes';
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
    height,
  }: ThreadRowProps) => {
    const name = channel.name ?? '';

    const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
      <ThreadMenu thread={channel} onClose={onClose} />
    ));

    return (
      <>
        <ListRow
          className={clsx(
            rowStyles.row,
            isSelected && styles.selected,
            isUnread && !isMuted && styles.unread,
            isMuted && !isSelected && styles.muted,
          )}
          href={getChannelPath(channel.guild_id, channel.id)}
          label={getRowLabel({ name, kind: 'thread', isUnread, mentionCount })}
          height={height}
          isSelected={isSelected}
          isUnread={isUnread}
          isMuted={isMuted}
          hasQuietUnread={hasQuietUnread && !isSelected}
          onContextMenu={openContextMenu}
          leading={<ThreadSpine isFirst={isFirst} isLast={isLast} />}
          trailing={mentionCount > 0 && <NumberBadge className={rowStyles.badge} count={mentionCount} aria-hidden />}
        >
          <ChannelName name={name} isThread />
        </ListRow>

        {contextMenu}
      </>
    );
  },
);

ThreadRow.displayName = 'ThreadRow';
