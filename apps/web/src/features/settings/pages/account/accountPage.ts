import { t } from '@discord/i18n';
import { UserIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { infoCategory } from './lib/info';
import { securityCategory } from './lib/security';

export const accountPage = page({
  key: 'account_panel',
  title: t.ACCOUNT,
  icon: UserIcon,
  items: [infoCategory, securityCategory],
});
