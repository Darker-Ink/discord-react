import { t } from '@discord-react/intl';
import { DoorExitIcon } from 'discord-mana';
import { accountModals } from '@/features/account';
import { page } from '@/features/settings/lib/nodes/define';

export const logOut = page({
  key: 'logout_sidebar_item',
  title: t.LOGOUT,
  icon: DoorExitIcon,
  isDestructive: true,
  onSelect: () => void accountModals.logOut.open(),
  items: [],
});
