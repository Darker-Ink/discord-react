import { HourCycle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { LanguageIcon } from 'discord-mana';
import { category, custom, page, radio } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { LanguageSelect } from './components/LanguageSelect';

const language = custom({
  key: 'language_select_setting',
  getSearchTerms: () => [intl.string(t.LANGUAGE)],
  Component: LanguageSelect,
});

const timeFormat = radio({
  key: 'time_format_setting',
  title: t.TIMESTAMP_HOUR_CYCLE,

  getSearchTerms: () => [
    intl.string(t.TIMESTAMP_HOUR_CYCLE),
    intl.string(t.TIMESTAMP_HOUR_CYCLE_12_HOUR),
    intl.string(t.TIMESTAMP_HOUR_CYCLE_24_HOUR),
  ],

  useOptions: () => [
    { name: intl.string(t.TIMESTAMP_HOUR_CYCLE_AUTO), value: HourCycle.AUTO },
    { name: intl.string(t.TIMESTAMP_HOUR_CYCLE_12_HOUR), value: HourCycle.H12 },
    { name: intl.string(t.TIMESTAMP_HOUR_CYCLE_24_HOUR), value: HourCycle.H23 },
  ],

  ...accountSetting('timestampHourCycle'),
});

export const languageAndTimePage = page({
  key: 'language_and_time_panel',
  title: t.LANGUAGE_AND_TIME,
  icon: LanguageIcon,
  items: [category({ key: 'language_and_time_category', items: [language, timeFormat] })],
});
