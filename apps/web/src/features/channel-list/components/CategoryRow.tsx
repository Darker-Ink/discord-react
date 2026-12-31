import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, Text, Tooltip } from 'discord-mana';
import { memo } from 'react';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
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
          aria-label={`${channel.name} (category)`}
        >
          <Tooltip text={channel.name} delay={500} overflowOnly ariaHidden>
            <Text tag="span" className={styles.name} variant="body-sm/medium" color="none">
              {channel.name}
            </Text>
          </Tooltip>

          <ChevronSmallDownIcon className={styles.icon} size="custom" color="currentColor" />
        </Clickable>
      </li>

      {contextMenu}
    </>
  );
});

CategoryRow.displayName = 'CategoryRow';
