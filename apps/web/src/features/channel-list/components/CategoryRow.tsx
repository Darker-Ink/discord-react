import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, PlusMediumIcon, Text, Tooltip } from 'discord-mana';
import { memo } from 'react';
import { openCreateChannel } from '@/features/channels';
import { RowAction } from '@/shared/components/RowAction';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import type { CategoryItem } from '@/features/channel-list/lib/listItems';
import { useChannelRow } from '@/features/channel-list/hooks/useChannelRow';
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

  const { dragProps, dragClassName } = useChannelRow(channel);
  const focusProps = useRovingFocus(channel.id);
  const { can } = usePermissions(channel.id);
  const toggle = () => void client.guilds.setCategoryCollapsed(guildId, channel.id, !isCollapsed);

  return (
    <>
      <li
        className={clsx(styles.row, isCollapsed && styles.collapsed, isMuted && styles.muted, dragClassName)}
        style={{ height }}
        {...dragProps}
        onContextMenu={openContextMenu}
      >
        <Clickable
          {...focusProps}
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
            tabIndex={focusProps.tabIndex}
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
