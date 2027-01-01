import { DmSpamFilter, ExplicitContentFilter, hasTeenDefault, TeenDefault } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { category, radio } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { useClientStore } from '@/shared/hooks/useClientStore';

const spamFilter = accountSetting('dmSpamFilter');
const oldFilter = accountSetting('explicitContentFilter');

/** Before it was a setting of its own. */
const FROM_OLD_FILTER = {
  [ExplicitContentFilter.Nobody]: DmSpamFilter.DISABLED,
  [ExplicitContentFilter.NonFriends]: DmSpamFilter.NON_FRIENDS,
  [ExplicitContentFilter.Everyone]: DmSpamFilter.FRIENDS_AND_NON_FRIENDS,
};

const useSpamFilter = () => {
  const filter = spamFilter.useValue();
  const fallback = FROM_OLD_FILTER[oldFilter.useValue()] ?? DmSpamFilter.NON_FRIENDS;
  const isLimited = useClientStore('account', (account) => hasTeenDefault(account, TeenDefault.SpamFilter));
  const isTeen = useClientStore('currentUser', ({ user }) => user?.nsfw_allowed === false);

  if (filter !== DmSpamFilter.DEFAULT_UNSET) {
    return filter;
  }

  return isTeen && isLimited ? DmSpamFilter.FRIENDS_AND_NON_FRIENDS : fallback;
};

const directMessageSpam = radio<DmSpamFilter>({
  key: 'dm_spam_setting',
  title: t.DM_SPAM_FILTER_TITLE,
  description: t.DM_SPAM_FILTER_SUBTITLE,
  useValue: useSpamFilter,
  setValue: spamFilter.setValue,

  getSearchTerms: () => [
    intl.string(t.SETTINGS_DM_SPAM_FILTER),
    intl.string(t.SETTINGS_DM_SPAM_FILTER_SEARCH_TERM_MESSAGES),
    intl.string(t.SETTINGS_DM_SPAM_FILTER_SEARCH_TERM_INBOX),
  ],

  useOptions: () => [
    { name: intl.string(t.DM_SPAM_FILTER_ALL), value: DmSpamFilter.FRIENDS_AND_NON_FRIENDS },
    { name: intl.string(t.DM_SPAM_FILTER_NON_FRIENDS), value: DmSpamFilter.NON_FRIENDS },
    { name: intl.string(t.DM_SPAM_FILTER_DISABLED), value: DmSpamFilter.DISABLED },
  ],
});

export const spamFiltersCategory = category({
  key: 'spam_filters_category',
  title: t.DM_SPAM_FILTERS_CATEGORY_TITLE,
  items: [directMessageSpam],
});
