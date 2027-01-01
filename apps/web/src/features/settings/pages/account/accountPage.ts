import { t } from '@discord/i18n';
import { UserIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { useStreamerModeNotice } from '@/features/settings/hooks/useStreamerModeNotice';
import { infoCategory } from './lib/info';
import { removalCategory } from './lib/removal';
import { securityCategory } from './lib/security';
import { standingCategory } from './lib/standing';

export const accountPage = page({
  key: 'account_panel',
  title: t.ACCOUNT,
  icon: UserIcon,
  useReplacement: useStreamerModeNotice,
  items: [infoCategory, securityCategory, standingCategory, removalCategory],
});
