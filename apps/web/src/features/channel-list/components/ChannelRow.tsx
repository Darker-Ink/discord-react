import { ChannelType, Permissions, isVocal, type Guild } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { NumberBadge, Tooltip } from 'discord-mana';
import { memo } from 'react';
import { ListRow } from '@/shared/components/ListRow';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { getChannelPath } from '@/shared/lib/routes';
import { getChannelIcon } from '@/shared/lib/channelIcon';
import type { ChannelItem } from '@/features/channel-list/lib/listItems';
import { getRowLabel } from '@/features/channel-list/lib/rowLabel';
import { getUserLimit } from '@/features/channel-list/lib/userLimit';
import { ChannelActions } from './ChannelActions';
import { ChannelMenu } from './ChannelMenu';
import { ChannelName } from './ChannelName';
import styles from './ChannelRow.module.css';
import { UserLimit } from './UserLimit';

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
    states,
    isSelected,
    isUnread,
    isMuted,
    hasQuietUnread,
    mentionCount,
    height,
  }: ChannelRowProps) => {
    const { can } = usePermissions(channel.id);
    const isLocked = isVocal(channel) && !can(Permissions.Connect);
    const { Icon, label } = getChannelIcon(channel, guild, isLocked);

    const iconLabel =
      hasThreads && channel.type === ChannelType.GuildText ? intl.string(t.CHANNEL_TOOLTIP_TEXT_ACTIVE_THREADS) : label;

    const name = channel.name ?? '';
    const userLimit = !isSelected && !isLocked && getUserLimit(channel, guild, states);

    const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
      <ChannelMenu channel={channel} guild={guild} onClose={onClose} />
    ));

    const info =
      mentionCount > 0 ? (
        <NumberBadge count={mentionCount} aria-hidden />
      ) : (
        userLimit && <UserLimit count={states.length} {...userLimit} />
      );

    return (
      <>
        <ListRow
          className={clsx(
            isSelected && styles.selected,
            isUnread && !isMuted && styles.unread,
            isMuted && !isSelected && styles.muted,
          )}
          href={isLocked ? null : getChannelPath(guild.id, channel.id)}
          label={getRowLabel({ channel, isUnread, mentionCount })}
          height={height}
          isSelected={isSelected}
          isUnread={isUnread}
          isMuted={isMuted}
          hasQuietUnread={hasQuietUnread && !isSelected}
          onContextMenu={openContextMenu}
          trailing={<ChannelActions channel={channel} isSelected={isSelected} isLocked={isLocked} info={info} />}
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
