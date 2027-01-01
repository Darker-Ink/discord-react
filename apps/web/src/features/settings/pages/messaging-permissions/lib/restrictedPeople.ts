import { intl, t } from '@discord/i18n';
import { category, custom } from '@/features/settings/lib/nodes/define';
import {
  BlockedPeople,
  IgnoredPeople,
} from '@/features/settings/pages/messaging-permissions/components/RestrictedPeople';
import { useRestrictedPeople } from '@/features/settings/pages/messaging-permissions/hooks/useRestrictedPeople';
import { helpArticle } from '@/shared/lib/helpArticle';

const COMPARISON_ARTICLE = '28084948873623';

const blocked = custom({
  key: 'blocked_users',
  getSearchTerms: () => [intl.string(t.USER_SETTINGS_BLOCKED_USERS_V2)],
  useIsShown: () => useRestrictedPeople('blocked').length > 0,
  Component: BlockedPeople,
});

const ignored = custom({
  key: 'ignored_users',
  getSearchTerms: () => [intl.string(t.USER_SETTINGS_IGNORED_USERS)],
  useIsShown: () => useRestrictedPeople('ignored').length > 0,
  Component: IgnoredPeople,
});

export const restrictedPeopleCategory = category({
  key: 'restricted_users_category',
  title: t.IGNORE_AND_BLOCK_CATEGORY_TITLE,

  useDescription: () =>
    intl.format(t.USER_SETTINGS_RESTRICTED_USERS_DESCRIPTION_V2, { helpArticle: helpArticle(COMPARISON_ARTICLE) }),

  useIsShown: () => {
    const blockedIds = useRestrictedPeople('blocked');
    const ignoredIds = useRestrictedPeople('ignored');

    return blockedIds.length > 0 || ignoredIds.length > 0;
  },

  items: [blocked, ignored],
});
