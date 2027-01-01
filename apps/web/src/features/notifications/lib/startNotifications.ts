import type { AppNotification } from '@discord/core';
import { notifications } from '@discord/settings';
import { client } from '@/shared/lib/client';
import { isStreamerModeHiding } from '@/shared/lib/streamerMode';
import { startPermissionRequests } from './askPermission';
import { getContent } from './content/getContent';
import { closeNotifications, trackNotification } from './openNotifications';
import { playInViewSound, playMessageSound } from './playSound';
import { showNotification } from './showNotification';

const notify = async (notification: AppNotification) => {
  if (isStreamerModeHiding('mutesNotifications')) {
    return;
  }

  if (notification.type === 'message-in-view') {
    playInViewSound();

    return;
  }

  const content = getContent(notification);

  if (!content) {
    return;
  }

  // Also without notifications, like Discord.
  if (notification.type === 'message') {
    playMessageSound();
  }

  const shown = notifications.get('isEnabled') && (await showNotification(content));

  if (shown && notification.type === 'message') {
    trackNotification(notification.channelId, shown);
  }
};

/** Shows and plays what the core says is worth a notification. */
export const startNotifications = () => {
  client.subscribe('NOTIFICATION', (notification) => void notify(notification));
  client.subscribe('NOTIFICATIONS_DISMISS', ({ channelId }) => closeNotifications(channelId));
  startPermissionRequests();
};
