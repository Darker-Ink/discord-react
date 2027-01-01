import { isPrivateChannel, isThread, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BellIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { ChannelNotificationMenu, ThreadNotificationMenu } from '@/features/channel-list';
import { CardButton } from './CardButton';
import { ConversationMuteMenu } from './ConversationMuteMenu';

export const NotificationsButton = ({ channel }: { channel: Channel }) => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      renderPopout={({ closePopout }) => {
        const props = {
          channel,
          'aria-label': intl.string(t.RECENTS_NOTIFICATIONS_MENU_LABEL),
          onClose: closePopout,
        };

        if (isPrivateChannel(channel)) {
          return <ConversationMuteMenu {...props} />;
        }

        return isThread(channel) ? (
          <ThreadNotificationMenu {...props} />
        ) : (
          <ChannelNotificationMenu {...props} hasServer />
        );
      }}
    >
      {({ onClick }) => (
        <CardButton buttonRef={ref} label={intl.string(t.NOTIFICATION_SETTINGS)} icon={BellIcon} onClick={onClick} />
      )}
    </Popout>
  );
};
