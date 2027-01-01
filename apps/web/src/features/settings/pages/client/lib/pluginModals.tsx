import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm, errorMessage } from '@/features/modals';
import { installPlugin, removePlugin, turnOnPlugin } from '@/features/plugins';

/** What a plugin can do, before it runs for the first time. */
const getWarning = (name: string, confirmText: string) => ({
  title: intl.formatToPlainString(t.CLIENT_PLUGIN_RUN_TITLE, { name }),
  subtitle: intl.string(t.CLIENT_PLUGIN_RUN_BODY),
  confirmText,
});

const installFailed = defineAlert<{ name: string; error: unknown }>(({ name, error }) => ({
  title: intl.formatToPlainString(t.CLIENT_PLUGIN_INSTALL_FAILED, { name }),
  subtitle: error instanceof Error ? error.message : errorMessage(error),
}));

const install = async (file: File) => {
  try {
    await installPlugin(await file.text(), file.name);
  } catch (error) {
    void installFailed.open({ name: file.name, error });
  }
};

export const confirmInstall = defineConfirm<{ file: File }>(({ file }) => ({
  ...getWarning(file.name, intl.string(t.CLIENT_PLUGIN_INSTALL)),

  // It closes first, or what went wrong would show on top of it.
  onConfirm: () => void install(file),
}));

/** For a file that the user put in the folder themselves. */
export const confirmFirstRun = defineConfirm<{ file: string }>(({ file }) => ({
  ...getWarning(file, intl.string(t.CLIENT_PLUGIN_TURN_ON)),
  onConfirm: () => turnOnPlugin(file),
}));

export const confirmRemove = defineConfirm<{ file: string; name: string }>(({ file, name }) => ({
  title: intl.formatToPlainString(t.CLIENT_PLUGIN_REMOVE_TITLE, { name }),
  subtitle: intl.string(t.CLIENT_PLUGIN_REMOVE_BODY),
  confirmText: intl.string(t.REMOVE),
  onConfirm: () => removePlugin(file),
}));
