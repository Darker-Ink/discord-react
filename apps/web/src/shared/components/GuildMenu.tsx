import { GuildFeature, isOptInEnabled, NotificationLevel } from '@discord-react/core';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import type { ReactNode } from 'react';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { useUnreadChannelIds } from '@/shared/hooks/useUnreadChannelIds';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';
import { renderNotificationItem } from '@/shared/lib/renderNotificationItem';

interface GuildMenuProps {
  guildId: string;
  onClose: () => void;

  /** More menu items, for the place it's opened from. */
  children?: ReactNode;
}

/** What the user can do with a server. */
export const GuildMenu = ({ guildId, onClose, children }: GuildMenuProps) => {
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const unreadIds = useUnreadChannelIds(guildId);

  if (!guild) {
    return null;
  }

  const areMutedHidden = settings?.hide_muted_channels ?? false;
  const areAllShown = !isOptInEnabled(settings);
  const level = settings?.message_notifications ?? NotificationLevel.Inherit;

  return (
    <Menu navId="guild-menu" aria-label={`${guild.name} actions`} onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark As Read"
          disabled={unreadIds.length === 0}
          action={() => void client.guilds.markRead(unreadIds)}
        />
      </MenuGroup>

      <MenuGroup>
        {renderMuteItem({
          name: 'Server',
          settings,
          onChange: (muted, duration) => void client.guilds.setMuted(guildId, muted, duration),
        })}

        {renderNotificationItem({
          level: level === NotificationLevel.Inherit ? guild.default_message_notifications : level,
          onChange: (next) => void client.guilds.setNotificationLevel(guildId, next),
        })}

        <MenuCheckboxItem
          id="hide-muted"
          label="Hide Muted Channels"
          checked={areMutedHidden}
          action={() => void client.guilds.setMutedChannelsHidden(guildId, !areMutedHidden)}
        />

        {guild.features.includes(GuildFeature.Community) && (
          <MenuCheckboxItem
            id="show-all"
            label="Show All Channels"
            checked={areAllShown}
            action={() => void client.guilds.setAllChannelsShown(guildId, !areAllShown)}
          />
        )}
      </MenuGroup>

      <MenuGroup>{children}</MenuGroup>
      <MenuGroup>{renderCopyItem('Copy Server ID', guildId)}</MenuGroup>
    </Menu>
  );
};
