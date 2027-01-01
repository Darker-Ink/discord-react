import { isThread, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BellIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { ThreadNotificationMenu } from '@/features/channel-list';
import { CardButton } from './CardButton';
import { ChannelMuteMenu } from './ChannelMuteMenu';

export const NotificationsButton = ({ channel }: { channel: Channel }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const NotificationMenu = isThread(channel) ? ThreadNotificationMenu : ChannelMuteMenu;

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      renderPopout={({ closePopout }) => (
        <NotificationMenu
          channel={channel}
          aria-label={intl.string(t.RECENTS_NOTIFICATIONS_MENU_LABEL)}
          onClose={closePopout}
        />
      )}
    >
      {({ onClick }) => (
        <CardButton buttonRef={ref} label={intl.string(t.NOTIFICATION_SETTINGS)} icon={BellIcon} onClick={onClick} />
      )}
    </Popout>
  );
};
