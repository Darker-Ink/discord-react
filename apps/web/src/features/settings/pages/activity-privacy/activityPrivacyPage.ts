import { t } from '@discord-react/intl';
import { UserPlatformIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';

export const activityPrivacyPage = page({
  key: 'activity_privacy_panel',
  title: t.ACTIVITY_PRIVACY,
  icon: UserPlatformIcon,
  items: [],
});
