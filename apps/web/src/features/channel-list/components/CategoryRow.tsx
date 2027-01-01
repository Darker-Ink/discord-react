import { Permissions } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, PlusMediumIcon, Text, Tooltip } from 'discord-mana';
import { memo } from 'react';
import { openCreateChannel } from '@/features/channels';
import { RowAction } from '@/shared/components/RowAction';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import type { CategoryItem } from '@/features/channel-list/lib/listItems';
import { CategoryMenu } from './CategoryMenu';
import styles from './CategoryRow.module.css';

interface CategoryRowProps extends CategoryItem {
  guildId: string;
  height: number;
}

export const CategoryRow = memo(({ channel, guildId, isCollapsed, isMuted, height }: CategoryRowProps) => {
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <CategoryMenu category={channel} guildId={guildId} onClose={onClose} />
  ));

  const { can } = usePermissions(channel.id);
  const toggle = () => void client.guilds.setCategoryCollapsed(guildId, channel.id, !isCollapsed);

  return (
    <>
      <li
        className={clsx(styles.row, isCollapsed && styles.collapsed, isMuted && styles.muted)}
        style={{ height }}
        onContextMenu={openContextMenu}
      >
        <Clickable
          className={styles.button}
          onClick={toggle}
          aria-expanded={!isCollapsed}
          aria-label={intl.formatToPlainString(t.CATEGORY_A11Y_LABEL, { categoryName: channel.name ?? '' })}
        >
          <Tooltip text={channel.name} delay={500} overflowOnly ariaHidden>
            <Text tag="span" className={styles.name} variant="body-sm/medium" color="none">
              {channel.name}
            </Text>
          </Tooltip>

          <ChevronSmallDownIcon className={styles.icon} size="custom" color="currentColor" />
        </Clickable>

        {can(Permissions.ManageChannels) && (
          <RowAction
            className={styles.add}
            icon={PlusMediumIcon}
            label={intl.string(t.CREATE_CHANNEL)}
            onClick={() => openCreateChannel(guildId, { categoryId: channel.id })}
          />
        )}
      </li>

      {contextMenu}
    </>
  );
});

CategoryRow.displayName = 'CategoryRow';
