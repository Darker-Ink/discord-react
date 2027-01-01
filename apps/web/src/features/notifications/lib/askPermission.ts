import { intl, t } from '@discord-react/intl';
import { notifications } from '@discord-react/settings';
import icon from '@/features/notifications/assets/discord.png';
import { playMessageSound } from './playSound';
import { showNotification } from './showNotification';

const greet = () => {
  playMessageSound();

  void showNotification({
    title: intl.string(t.NOTIFICATION_TITLE_DISCORD),
    body: intl.string(t.NOTIFICATIONS_ENABLED_GREETING),
    icon,
    tag: 'hello',
    onClick: () => undefined,
  });
};

/** Browsers ask the user when the setting is turned on. If they say no, it's off again. */
export const startPermissionRequests = () => {
  notifications.subscribe('isEnabled', async (isEnabled) => {
    if (!isEnabled || !('Notification' in window) || Notification.permission === 'granted') {
      return;
    }

    if ((await Notification.requestPermission()) === 'granted') {
      greet();
    } else {
      notifications.set('isEnabled', false);
    }
  });
};
