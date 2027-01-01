import { t } from '@discord/i18n';
import { notifications } from '@discord/settings';
import { category, toggle } from '@/features/settings/lib/nodes/define';
import { deviceSetting } from '@/features/settings/lib/values';

const unreadBadge = toggle({
  key: 'enable_unread_message_badge',
  title: t.USER_SETTINGS_NOTIFICATIONS_SHOW_BADGE_LABEL,
  description: t.USER_SETTINGS_NOTIFICATIONS_SHOW_BADGE_BODY,
  ...deviceSetting(notifications, 'unreadBadge'),
});

export const badgesCategory = category({
  key: 'notifications_badges_category',
  title: t.BADGES,
  items: [unreadBadge],
});
