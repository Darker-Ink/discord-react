import { useSyncExternalStore } from 'react';
import { intl } from './intl';

let revision = 0;

intl.onLocaleChange(() => {
  revision += 1;
});

export const useLocale = () => useSyncExternalStore(intl.onLocaleChange, () => intl.currentLocale);

/** Changes whenever all text has to render again. Use it as the `key` of the app. */
export const useIntlRevision = () => useSyncExternalStore(intl.onLocaleChange, () => revision);

/** A hook for an object with text in it, which is made once for every language. */
export const createTextHook = <Text>(createText: () => Text) => {
  let text: Text;
  let madeAt = -1;

  const getText = () => {
    if (madeAt !== revision) {
      text = createText();
      madeAt = revision;
    }

    return text;
  };

  return () => useSyncExternalStore(intl.onLocaleChange, getText);
};
