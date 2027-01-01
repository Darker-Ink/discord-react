import { getOverride, isChannelMuted, isThread, ThreadMemberFlags, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { BellIcon, BellSlashIcon, HeaderBar, Menu, MenuGroup, Popout } from 'discord-mana';
import { useRef } from 'react';
import { useThreadItems, useThreadNotificationFlag } from '@/features/channel-list';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { renderChannelNotificationItems } from '@/shared/lib/renderChannelNotificationItems';

interface NotificationsButtonProps {
  /** A server's channel or thread. */
  channel: Channel;
}

interface NotificationsMenuProps extends NotificationsButtonProps {
  onClose: () => void;
}

const ChannelMenu = ({ channel, onClose }: NotificationsMenuProps) => {
  const settings = useGuildSettings(channel.guild_id);

  return (
    <Menu
      navId="channel-notifications"
      aria-label={intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>{renderChannelNotificationItems(channel, getOverride(settings, channel.id))}</MenuGroup>
    </Menu>
  );
};

const ThreadMenu = ({ channel: thread, onClose }: NotificationsMenuProps) => {
  const items = useThreadItems(thread);

  return (
    <Menu
      navId="thread-notifications"
      aria-label={intl.string(t.THREAD_ACTIONS_MENU_LABEL)}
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

export const NotificationsButton = ({ channel }: NotificationsButtonProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const isMuted = isChannelMuted(channel, useGuildSettings(channel.guild_id));
  const isSilentThread = useThreadNotificationFlag(channel) === ThreadMemberFlags.Nothing;
  const isSilent = isThread(channel) ? isSilentThread : isMuted;
  const NotificationsMenu = isThread(channel) ? ThreadMenu : ChannelMenu;
  const label = intl.string(t.NOTIFICATION_SETTINGS);

  return (
    <Popout
      targetElementRef={buttonRef}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      renderPopout={({ closePopout }) => <NotificationsMenu channel={channel} onClose={closePopout} />}
    >
      {(props, { isShown }) => (
        <HeaderBar.Icon
          {...props}
          ref={buttonRef}
          icon={isSilent ? BellSlashIcon : BellIcon}
          selected={isShown}
          tooltip={isShown ? null : label}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={isShown}
        />
      )}
    </Popout>
  );
};
