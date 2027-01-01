import { ReactionNotifications } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { notifications } from '@discord/settings';
import { category, fieldSet, select, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting, deviceSetting } from '@/features/settings/lib/values';

const desktopNotifications = toggle({
  key: 'desktop_notifications',
  title: t.DESKTOP_NOTIFICATIONS_ENABLE,
  description: t.DESKTOP_NOTIFICATIONS_ENABLE_BODY,
  ...deviceSetting(notifications, 'isEnabled'),
});

const taskbarFlash = toggle({
  key: 'task_bar_flashing',
  title: t.USER_SETTINGS_NOTIFICATIONS_SHOW_FLASH_LABEL,
  description: t.USER_SETTINGS_NOTIFICATIONS_SHOW_FLASH_BODY,
  useIsShown: () => window.desktop?.platform === 'win32',
  ...deviceSetting(notifications, 'taskbarFlash'),
});

const streams = toggle({
  key: 'go_live_notifications',
  title: t.GO_LIVE_NOTIFICATIONS_TITLE,
  ...accountSetting('streamNotificationsEnabled'),
});

const friendAnniversaries = toggle({
  key: 'friend_anniversary_notifications',
  title: t.PREMIUM_GIFTING_INTENT_FRIEND_ANNIVERSARY_NOTIFICATIONS_TITLE,
  getSearchTerms: () => [intl.string(t.PREMIUM_GIFTING_INTENT_FRIEND_ANNIVERSARY_NOTIFICATIONS)],
  ...accountSetting('friendAnniversaryNotifications'),
});

const friendsOnline = toggle({
  key: 'friend_online_notifications',
  title: t.FRIEND_ONLINE_NOTIFICATIONS_TITLE,
  ...accountSetting('friendOnlineNotifications'),
});

const profileUpdates = toggle({
  key: 'profile_updates_notifications',
  title: t.PROFILE_UPDATES_NOTIFICATIONS_TITLE,
  ...accountSetting('profileUpdateNotifications'),
});

const reactions = select({
  key: 'reaction_notifications',
  title: t.REACTION_NOTIFICATIONS_TITLE,
  ...accountSetting('reactionNotifications'),

  useOptions: () => [
    {
      id: 'enabled',
      label: intl.string(t.REACTION_NOTIFICATIONS_ENABLED),
      value: ReactionNotifications.NOTIFICATIONS_ENABLED,
    },
    { id: 'only_dms', label: intl.string(t.REACTION_NOTIFICATIONS_ONLY_DMS), value: ReactionNotifications.ONLY_DMS },
    {
      id: 'disabled',
      label: intl.string(t.REACTION_NOTIFICATIONS_DISABLED),
      value: ReactionNotifications.NOTIFICATIONS_DISABLED,
    },
  ],
});

export const overviewCategory = category({
  key: 'notifications_overview_category',
  title: t.OVERVIEW,
  items: [
    desktopNotifications,
    taskbarFlash,
    fieldSet({
      key: 'notification_selection_field_set',
      title: t.NOTIFICATION_SELECTION_TITLE,
      isCompact: true,
      items: [streams, friendAnniversaries, friendsOnline, profileUpdates, reactions],
    }),
  ],
});
