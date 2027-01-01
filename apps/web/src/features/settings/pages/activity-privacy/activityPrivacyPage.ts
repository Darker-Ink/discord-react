import { t } from '@discord/i18n';
import { UserPlatformIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { joiningCategory } from './lib/joining';
import { serversCategory } from './lib/servers';
import { sharingCategory } from './lib/sharing';

export const activityPrivacyPage = page({
  key: 'activity_privacy_panel',
  title: t.ACTIVITY_PRIVACY,
  icon: UserPlatformIcon,
  items: [sharingCategory, serversCategory, joiningCategory],
});
