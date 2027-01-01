import { intl, t } from '@discord/i18n';

/** What's unread on the icon in the dock or taskbar. -1 is a dot. */
export const showDesktopBadge = (count: number) => {
  window.desktop?.window.setBadge({ count, description: count === 0 ? '' : intl.string(t.NOTIFICATIONS) });
};
