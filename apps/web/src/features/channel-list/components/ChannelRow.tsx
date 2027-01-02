import { ChannelType, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Tooltip } from 'discord-mana';
import { memo } from 'react';
import { MentionBadge } from '@/shared/components/MentionBadge';
import { ListRow } from '@/shared/components/ListRow';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useChannelPath } from '@/features/channel-list/lib/listPlace';
import { getChannelIcon } from '@/shared/lib/channelIcon';
import type { ChannelItem } from '@/features/channel-list/lib/listItems';
import { getRowLabel } from '@/features/channel-list/lib/rowLabel';
import { useHoverDelay } from '@/shared/hooks/useHoverDelay';
import { usePostCounts } from '@/features/channel-list/hooks/usePostCounts';
import { useChannelRow } from '@/features/channel-list/hooks/useChannelRow';
import { ChannelActions } from './ChannelActions';
import { ChannelName } from './ChannelName';
import styles from './ChannelRow.module.css';
import { MoreThreads } from './MoreThreads';
import { PostCount } from './PostCount';
import { RowMenu } from './RowMenu';

interface ChannelRowProps extends ChannelItem {
  guild: Guild;
  isSelected: boolean;
  height: number;
}

export const ChannelRow = memo(
  ({
    channel,
    guild,
    hasThreads,
    isSelected,
    isUnread,
    isMuted,
    hasQuietUnread,
    mentionCount,
    isLowImportance,
    height,
  }: ChannelRowProps) => {
    const { Icon, label } = getChannelIcon(channel, guild, false);

    const iconLabel =
      hasThreads && channel.type === ChannelType.GuildText ? intl.string(t.CHANNEL_TOOLTIP_TEXT_ACTIVE_THREADS) : label;

    const { dragProps, dragClassName } = useChannelRow(channel);
    const getPath = useChannelPath();
    const name = channel.name ?? '';

    const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
      <RowMenu channelId={channel.id} guild={guild} onClose={onClose} />
    ));

    const postCounts = usePostCounts(channel);
    const moreThreads = useHoverDelay();

    const info =
      mentionCount > 0 ? (
        <MentionBadge count={mentionCount} isLowImportance={isLowImportance} aria-hidden />
      ) : (
        !isMuted && (postCounts.newCount > 0 || postCounts.unreadCount > 0) && <PostCount {...postCounts} />
      );

    return (
      <>
        <ListRow
          id={channel.id}
          className={clsx(
            isSelected && styles.selected,
            isUnread && !isMuted && styles.unread,
            isMuted && !isSelected && styles.muted,
            dragClassName,
          )}
          dragProps={dragProps}
          href={getPath(channel)}
          label={getRowLabel({ channel, isUnread, mentionCount })}
          height={height}
          isSelected={isSelected}
          isUnread={isUnread}
          isMuted={isMuted}
          hasQuietUnread={hasQuietUnread && !isSelected}
          onContextMenu={openContextMenu}
          onHoverChange={hasThreads ? moreThreads.handleHoverChange : undefined}
          leading={moreThreads.isShown && <MoreThreads channel={channel} onClose={moreThreads.hide} />}
          trailing={<ChannelActions channel={channel} isSelected={isSelected} info={info} />}
        >
          <Tooltip text={iconLabel} delay={500} ariaHidden>
            <Icon className={styles.icon} size="custom" color="currentColor" />
          </Tooltip>

          <ChannelName name={name} />
        </ListRow>

        {contextMenu}
      </>
    );
  },
);

ChannelRow.displayName = 'ChannelRow';
