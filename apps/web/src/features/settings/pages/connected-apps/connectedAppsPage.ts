import { t } from '@discord/i18n';
import { LinkIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { authorizedAppsCategory } from './lib/authorizedApps';
import { connectionsCategory } from './lib/connections';

export const connectedAppsPage = page({
  key: 'connected_apps_panel',
  title: t.CONNECTED_APPS,
  icon: LinkIcon,
  items: [connectionsCategory, authorizedAppsCategory],
});
