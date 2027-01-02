import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { memo } from 'react';
import { openCreateChannel } from '@/features/channels';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import type { CategoryItem } from '@/features/channel-list/lib/listItems';
import { CategoryMenu } from './CategoryMenu';
import { CategoryTitle } from './CategoryTitle';

interface CategoryRowProps extends CategoryItem {
  guildId: string;
  height: number;
}

export const CategoryRow = memo(({ channel, guildId, isCollapsed, isMuted, height }: CategoryRowProps) => {
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <CategoryMenu category={channel} guildId={guildId} onClose={onClose} />
  ));

  const canAdd = usePermissions(channel.id).can(Permissions.ManageChannels);

  return (
    <>
      <CategoryTitle
        channel={channel}
        isCollapsed={isCollapsed}
        isMuted={isMuted}
        height={height}
        onToggle={() => void client.guilds.setCategoryCollapsed(guildId, channel.id, !isCollapsed)}
        onContextMenu={openContextMenu}
        onAdd={canAdd ? () => openCreateChannel(guildId, { categoryId: channel.id }) : undefined}
        addLabel={intl.string(t.CREATE_CHANNEL)}
      />

      {contextMenu}
    </>
  );
});

CategoryRow.displayName = 'CategoryRow';
