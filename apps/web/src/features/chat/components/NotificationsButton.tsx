import { getOverride, isChannelMuted, isThread, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { BellIcon, BellSlashIcon, HeaderBar, Menu, MenuGroup, Popout } from 'discord-mana';
import { useRef } from 'react';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { client } from '@/shared/lib/client';
import { renderChannelNotificationItems } from '@/shared/lib/renderChannelNotificationItems';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';

interface NotificationsButtonProps {
  /** A server's channel or thread. */
  channel: Channel;
}

const NotificationsMenu = ({ channel, onClose }: NotificationsButtonProps & { onClose: () => void }) => {
  const settings = useGuildSettings(channel.guild_id);
  const isPost = useIsPost(channel);

  const items = isThread(channel)
    ? renderMuteItem({
        target: isPost ? 'post' : 'thread',
        settings: channel.member && { muted: false, ...channel.member },
        onChange: (muted, duration) => void client.threads.setMuted(channel.id, muted, duration),
      })
    : renderChannelNotificationItems(channel, getOverride(settings, channel.id));

  return (
    <Menu
      navId="channel-notifications"
      aria-label={intl.string(isThread(channel) ? t.THREAD_ACTIONS_MENU_LABEL : t.CHANNEL_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>{items}</MenuGroup>
    </Menu>
  );
};

export const NotificationsButton = ({ channel }: NotificationsButtonProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const isMuted = isChannelMuted(channel, useGuildSettings(channel.guild_id));

  // Only threads that the user joined have settings.
  if (isThread(channel) && !channel.member) {
    return null;
  }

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
          icon={isMuted ? BellSlashIcon : BellIcon}
          selected={isShown}
          tooltip={isShown ? null : intl.string(t.NOTIFICATION_SETTINGS)}
          aria-label={intl.string(t.NOTIFICATION_SETTINGS)}
          aria-haspopup="menu"
          aria-expanded={isShown}
        />
      )}
    </Popout>
  );
};
