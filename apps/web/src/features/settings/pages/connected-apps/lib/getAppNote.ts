import type { Application } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { openSettings } from '@/features/settings/lib/openSettings';
import { isConsoleApp, isParentApp } from '@/shared/lib/applications';

/** What else an app is, as taking its access away changes that too. */
export const getAppNote = (application: Application) => {
  const applicationName = application.name;

  if (isParentApp(application)) {
    return intl.format(t.AUTHORIZED_APP_IS_PARENT, { applicationName });
  }

  if (isConsoleApp(application.id)) {
    return intl.format(t.AUTHORIZED_APP_IS_CONNECTED_ACCOUNT, {
      applicationName,
      onConnectionPress: () => openSettings('connections_category'),
    });
  }

  return undefined;
};
