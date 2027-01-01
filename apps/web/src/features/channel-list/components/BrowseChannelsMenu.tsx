import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { renderAllChannelsItem } from '@/shared/lib/renderAllChannelsItem';

interface BrowseChannelsMenuProps {
  guild: Guild;
  onClose: () => void;
}

/** For a right click on "Browse Channels" or "Channels & Roles". */
export const BrowseChannelsMenu = ({ guild, onClose }: BrowseChannelsMenuProps) => {
  const settings = useGuildSettings(guild.id);

  return (
    <Menu
      navId="guild-browse-channels-context-menu"
      aria-label={intl.string(t.ACTIONS)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>{renderAllChannelsItem(guild, settings)}</MenuGroup>
    </Menu>
  );
};
