import { notifications } from '@discord-react/settings';
import { roundImage } from './roundImage';
import type { NotificationContent } from './types';

const focusWindow = () => {
  if (window.desktop) {
    window.desktop.window.focus();
  } else {
    window.focus();
  }
};

/** Shows it outside of the window. Null when the system or the browser doesn't allow that. */
export const showNotification = async ({ title, body, icon, isAvatar, tag, onClick }: NotificationContent) => {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return null;
  }

  const roundIcon = isAvatar && icon ? await roundImage(icon) : icon;

  if (notifications.get('taskbarFlash')) {
    window.desktop?.window.flash();
  }

  try {
    // The sounds are our own.
    const notification = new Notification(title, { body, icon: roundIcon, tag, silent: true });

    notification.addEventListener('click', () => {
      focusWindow();
      notification.close();
      onClick();
    });

    return notification;
  } catch {
    // Browsers on phones only let service workers show them.
    return null;
  }
};
