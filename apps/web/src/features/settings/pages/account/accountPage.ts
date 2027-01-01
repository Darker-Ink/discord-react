import { t } from '@discord-react/intl';
import { UserIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';

export const accountPage = page({
  key: 'account_panel',
  title: t.ACCOUNT,
  icon: UserIcon,
  items: [],
});
