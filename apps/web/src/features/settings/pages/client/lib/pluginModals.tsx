import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';
import { removePlugin, turnOnPlugins } from '@/features/plugins';

/** What a plugin can do, before it runs for the first time. */
const getWarning = (name: string, confirmText: string) => ({
  title: intl.formatToPlainString(t.CLIENT_PLUGIN_RUN_TITLE, { name }),
  subtitle: intl.string(t.CLIENT_PLUGIN_RUN_BODY),
  confirmText,
});

export const confirmInstall = defineConfirm<{ names: string[]; onConfirm: () => void }>(({ names, onConfirm }) => ({
  ...getWarning(names[0]!, intl.string(t.CLIENT_PLUGIN_INSTALL)),
  ...(names.length > 1 && { title: intl.formatToPlainString(t.CLIENT_PLUGINS_RUN_TITLE, { count: names.length }) }),
  onConfirm,
}));

/** For a file that the user put in the folder themselves. */
export const confirmFirstRun = defineConfirm<{ file: string }>(({ file }) => ({
  ...getWarning(file, intl.string(t.CLIENT_PLUGIN_TURN_ON)),
  onConfirm: () => turnOnPlugins([file]),
}));

export const confirmRemove = defineConfirm<{ file: string; name: string }>(({ file, name }) => ({
  title: intl.formatToPlainString(t.CLIENT_PLUGIN_REMOVE_TITLE, { name }),
  subtitle: intl.string(t.CLIENT_PLUGIN_REMOVE_BODY),
  confirmText: intl.string(t.REMOVE),
  onConfirm: () => removePlugin(file),
}));
