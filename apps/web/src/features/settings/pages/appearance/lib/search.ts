import { intl, t } from '@discord/i18n';
import { category, radio } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';

const searchesAllDms = accountSetting('isCrossDmSearchEnabled');

export const searchCategory = category({
  key: 'appearance_search_category',
  title: t.SEARCH,
  items: [
    radio<'this' | 'all'>({
      key: 'message_search_default_dm_search_behavior',
      title: t.DISPLAY_DEFAULT_DM_SEARCH_BEHAVIOR_TITLE,
      getSearchTerms: () => [intl.string(t.USER_SETTINGS_MESSAGE_SEARCH_ALL_DMS)],
      useValue: () => (searchesAllDms.useValue() ? 'all' : 'this'),
      setValue: (value) => searchesAllDms.setValue(value === 'all'),

      useOptions: () => [
        { name: intl.string(t.DISPLAY_DEFAULT_DM_SEARCH_BEHAVIOR_OPTION_THIS_DM), value: 'this' },
        { name: intl.string(t.DISPLAY_DEFAULT_DM_SEARCH_BEHAVIOR_OPTION_ALL_DMS), value: 'all' },
      ],
    }),
  ],
});
