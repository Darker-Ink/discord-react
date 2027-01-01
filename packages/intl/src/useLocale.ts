import { useSyncExternalStore } from 'react';
import { intl } from './intl';

let revision = 0;

intl.onLocaleChange(() => {
  revision += 1;
});

export const useLocale = () => useSyncExternalStore(intl.onLocaleChange, () => intl.currentLocale);

/** Changes whenever all text has to render again. Use it as the `key` of the app. */
export const useIntlRevision = () => useSyncExternalStore(intl.onLocaleChange, () => revision);
