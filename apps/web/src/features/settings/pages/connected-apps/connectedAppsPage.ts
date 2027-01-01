import { t } from '@discord/i18n';
import { LinkIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';

export const connectedAppsPage = page({
  key: 'connected_apps_panel',
  title: t.CONNECTED_APPS,
  icon: LinkIcon,
  items: [],
});
