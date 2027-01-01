import { intl, t } from '@discord/i18n';
import { category, custom } from '@/features/settings/lib/nodes/define';
import { AuthorizedApps } from '@/features/settings/pages/connected-apps/components/AuthorizedApps';
import { loadAuthorizations } from '@/features/settings/lib/authorizations';

const appList = custom({
  key: 'authorized_apps_list_setting',
  getSearchTerms: () => [intl.string(t.AUTHORIZED_APPS)],
  Component: AuthorizedApps,
});

export const authorizedAppsCategory = category({
  key: 'authorized_apps_category',
  title: t.AUTHORIZED_APPS,
  description: t.AUTHORIZED_APPS_DESCRIPTION,
  items: [appList],
  onShow: () => void loadAuthorizations(),
});
