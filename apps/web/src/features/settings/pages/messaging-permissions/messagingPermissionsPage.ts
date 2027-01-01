import { t } from '@discord/i18n';
import { ChatShieldIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';

export const messagingPermissionsPage = page({
  key: 'messaging_permissions_panel',
  title: t.MESSAGING_PERMISSIONS,
  icon: ChatShieldIcon,
  items: [],
});
