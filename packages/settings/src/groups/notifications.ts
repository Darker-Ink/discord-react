import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { choice, toggle } from '@settings/definitions';
import { desktopPlatform } from '@settings/desktopPlatform';

/** They're only for this device, like in Discord. */
export const notifications = defineSettings({
  id: 'notifications',
  title: t.NOTIFICATIONS,
  hasOwnPage: true,
  settings: {
    // Browsers only show them once the user allowed it.
    isEnabled: toggle({
      label: t.DESKTOP_NOTIFICATIONS_ENABLE,
      description: t.DESKTOP_NOTIFICATIONS_ENABLE_BODY,
      default: desktopPlatform !== undefined,
    }),

    taskbarFlash: toggle({
      label: t.USER_SETTINGS_NOTIFICATIONS_SHOW_FLASH_LABEL,
      description: t.USER_SETTINGS_NOTIFICATIONS_SHOW_FLASH_BODY,
      hidden: desktopPlatform !== 'win32',
      default: true,
    }),

    unreadBadge: toggle({
      label: t.USER_SETTINGS_NOTIFICATIONS_SHOW_BADGE_LABEL,
      description: t.USER_SETTINGS_NOTIFICATIONS_SHOW_BADGE_BODY,
      default: true,
    }),

    /** Which messages are read out loud. */
    spokenMessages: choice(['all', 'current-channel', 'none'], 'none'),
  },
});
