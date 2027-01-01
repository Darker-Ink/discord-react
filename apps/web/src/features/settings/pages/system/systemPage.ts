import { t } from '@discord-react/intl';
import { KeyboardIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';

export const systemPage = page({
  key: 'system_panel',
  title: t.SYSTEM,
  icon: KeyboardIcon,
  items: [],
});
