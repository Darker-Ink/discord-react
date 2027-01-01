import { createLoader, makeMessagesProxy } from '@discord/intl';
import { imports, onUpdate } from 'virtual:intl';
import type { Messages } from './generated';
import { intl } from './intl';
import { DEFAULT_LOCALE } from './locales';

export const loader = createLoader(imports, DEFAULT_LOCALE);

/** Every message. Write it as `t.LOGIN`, because the build shortens the names. */
export const t = makeMessagesProxy(loader) as unknown as Messages;

// Only in dev, after a message file was edited.
onUpdate((locale, messages) => {
  loader.messages[locale] = messages;
  loader._parseCache = {};
  intl.emitLocaleChange(intl.currentLocale);
});
