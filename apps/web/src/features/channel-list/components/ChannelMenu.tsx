import { getOverride, type Channel } from '@discord-react/core';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { useUnreadIdsInside } from '@/features/channel-list/hooks/useUnreadIdsInside';
import { client } from '@/shared/lib/client';
import { renderChannelNotificationItems } from '@/shared/lib/renderChannelNotificationItems';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { getChannelLink } from '@/shared/lib/routes';

interface ChannelMenuProps {
  channel: Channel;
  guildId: string;
  onClose: () => void;
}

export const ChannelMenu = ({ channel, guildId, onClose }: ChannelMenuProps) => {
  const override = getOverride(useGuildSettings(guildId), channel.id);
  const unreadIds = useUnreadIdsInside(guildId, channel.id);

  return (
    <Menu navId="channel-menu" aria-label="Channel actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark As Read"
          disabled={unreadIds.length === 0}
          action={() => void client.guilds.markRead(unreadIds)}
        />
      </MenuGroup>

      <MenuGroup>{renderChannelNotificationItems(channel, override)}</MenuGroup>

      <MenuGroup>
        {renderCopyItem('Copy Link', getChannelLink(guildId, channel.id))}
        {renderCopyItem('Copy Channel ID', channel.id)}
      </MenuGroup>
    </Menu>
  );
};
