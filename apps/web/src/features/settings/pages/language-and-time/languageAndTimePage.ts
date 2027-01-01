import { t } from '@discord-react/intl';
import { LanguageIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';

export const languageAndTimePage = page({
  key: 'language_and_time_panel',
  title: t.LANGUAGE_AND_TIME,
  icon: LanguageIcon,
  items: [],
});
