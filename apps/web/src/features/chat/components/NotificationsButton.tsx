import {
  getNotificationLevel,
  isChannelMuted,
  isThread,
  NotificationLevel,
  ThreadMemberFlags,
  type Channel,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BellIcon, BellSlashIcon, HeaderBar, Popout } from 'discord-mana';
import { useRef } from 'react';
import { ChannelNotificationMenu, ThreadNotificationMenu, useThreadNotificationFlag } from '@/features/channel-list';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

interface NotificationsButtonProps {
  /** A server's channel or thread. */
  channel: Channel;
}

export const NotificationsButton = ({ channel }: NotificationsButtonProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const { id, guild_id: guildId = '' } = channel;
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);
  const isMuted = isChannelMuted(channel, settings);
  const isQuiet = isMuted || getNotificationLevel(channel, settings, guild) !== NotificationLevel.AllMessages;
  const toggleMute = () => void client.guilds.setChannelMuted(guildId, id, !isMuted, null);

  const isSilentThread = useThreadNotificationFlag(channel) === ThreadMemberFlags.Nothing;
  const isSilent = isThread(channel) ? isSilentThread : isQuiet;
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
          onClick={(event) => (event.shiftKey && !isThread(channel) ? toggleMute() : props.onClick(event))}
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
