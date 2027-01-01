import { t } from '@discord-react/intl';
import { BellIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';

export const notificationsPage = page({
  key: 'notifications_panel',
  title: t.NOTIFICATIONS,
  icon: BellIcon,
  items: [],
});
