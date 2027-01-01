import { getOverride, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { useThreadItems } from '@/features/channel-list/hooks/useThreadItems';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { renderChannelNotificationItems } from '@/shared/lib/renderChannelNotificationItems';

interface NotificationMenuProps {
  channel: Channel;
  onClose: () => void;
  'aria-label'?: string;
}

/** What makes a sound in a server's channel. */
export const ChannelNotificationMenu = ({ channel, onClose, 'aria-label': label }: NotificationMenuProps) => {
  const settings = useGuildSettings(channel.guild_id);

  return (
    <Menu
      navId="channel-notifications"
      aria-label={label ?? intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>{renderChannelNotificationItems(channel, getOverride(settings, channel.id))}</MenuGroup>
    </Menu>
  );
};

export const ThreadNotificationMenu = ({ channel: thread, onClose, 'aria-label': label }: NotificationMenuProps) => {
  const items = useThreadItems(thread);

  return (
    <Menu
      navId="thread-notifications"
      aria-label={label ?? intl.string(t.THREAD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        {items.join}
        {items.mute}
      </MenuGroup>

      <MenuGroup>{items.notificationOptions}</MenuGroup>
      <MenuGroup>{items.leave}</MenuGroup>
    </Menu>
  );
};
