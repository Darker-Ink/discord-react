import { intl, t } from '@discord-react/intl';
import { AngleBracketsIcon } from 'discord-mana';
import { category, page, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';

const API_DOCS_URL = 'https://discord.com/developers/docs/intro';

const developerMode = toggle({
  key: 'developer_mode',
  title: t.DEVELOPER_MODE,
  useDescription: () => intl.format(t.DEVELOPER_MODE_HELP_TEXT, { apiDocsUrl: API_DOCS_URL }),
  ...accountSetting('developerMode'),
});

export const developerPage = page({
  key: 'developer_panel',
  title: t.SETTINGS_DEVELOPER,
  icon: AngleBracketsIcon,
  items: [category({ key: 'developer_category', items: [developerMode] })],
});
