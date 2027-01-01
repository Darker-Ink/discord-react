import { t } from '@discord/i18n';
import { BellIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { advancedCategory } from './lib/advanced';
import { badgesCategory } from './lib/badges';
import { emailCategory } from './lib/email';
import { overviewCategory } from './lib/overview';
import { soundsCategory } from './lib/sounds';

export const notificationsPage = page({
  key: 'notifications_panel',
  title: t.NOTIFICATIONS,
  icon: BellIcon,
  items: [overviewCategory, soundsCategory, badgesCategory, emailCategory, advancedCategory],
});
