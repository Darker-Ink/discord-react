import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AngleBracketsIcon } from 'discord-mana';
import { category, page, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';

const developerMode = toggle({
  key: 'developer_mode',
  title: t.DEVELOPER_MODE,
  useDescription: () => intl.format(t.DEVELOPER_MODE_HELP_TEXT, { apiDocsUrl: DiscordURL.ApiDocs }),
  ...accountSetting('developerMode'),
});

export const developerPage = page({
  key: 'developer_panel',
  title: t.SETTINGS_DEVELOPER,
  icon: AngleBracketsIcon,
  items: [category({ key: 'developer_category', items: [developerMode] })],
});
