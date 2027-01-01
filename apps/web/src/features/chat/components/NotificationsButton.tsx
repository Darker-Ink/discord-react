import { isChannelMuted, isThread, ThreadMemberFlags, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BellIcon, BellSlashIcon, HeaderBar, Popout } from 'discord-mana';
import { useRef } from 'react';
import { ChannelNotificationMenu, ThreadNotificationMenu, useThreadNotificationFlag } from '@/features/channel-list';
import { useGuildSettings } from '@/shared/hooks/useEntities';

interface NotificationsButtonProps {
  /** A server's channel or thread. */
  channel: Channel;
}

export const NotificationsButton = ({ channel }: NotificationsButtonProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const isMuted = isChannelMuted(channel, useGuildSettings(channel.guild_id));
  const isSilentThread = useThreadNotificationFlag(channel) === ThreadMemberFlags.Nothing;
  const isSilent = isThread(channel) ? isSilentThread : isMuted;
  const NotificationsMenu = isThread(channel) ? ThreadNotificationMenu : ChannelNotificationMenu;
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
