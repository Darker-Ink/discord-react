import { Permissions, isVocal, type Guild } from '@discord-react/core';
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
import { ChannelMenu } from './ChannelMenu';
import { ChannelName } from './ChannelName';
import styles from './ChannelRow.module.css';

interface ChannelRowProps extends ChannelItem {
  guild: Guild;
  isSelected: boolean;
  height: number;
}

export const ChannelRow = memo(
  ({ channel, guild, isSelected, isUnread, isMuted, mentionCount, height }: ChannelRowProps) => {
    const { can } = usePermissions(channel.id);
    const isLocked = isVocal(channel) && !can(Permissions.Connect);
    const { Icon, label } = getChannelIcon(channel, guild, isLocked);
    const name = channel.name ?? '';

    const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
      <ChannelMenu channel={channel} guildId={guild.id} onClose={onClose} />
    ));

    return (
      <>
        <ListRow
          className={clsx(
            isSelected && styles.selected,
            isUnread && !isMuted && styles.unread,
            isMuted && !isSelected && styles.muted,
          )}
          href={isLocked ? null : getChannelPath(guild.id, channel.id)}
          label={getRowLabel({ name, kind: `${label} channel`, isUnread, mentionCount })}
          height={height}
          isSelected={isSelected}
          isUnread={isUnread}
          isMuted={isMuted}
          onContextMenu={openContextMenu}
          trailing={mentionCount > 0 && <NumberBadge count={mentionCount} aria-hidden />}
        >
          <Tooltip text={label} delay={500} ariaHidden>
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
