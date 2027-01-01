import { intl, t } from '@discord/i18n';

const APP_NAME = 'Inkcord';

/** The menu of the icon in the tray, in the language of the client. */
export const startLabelingTray = () => {
  const { desktop } = window;

  if (!desktop) {
    return;
  }

  const label = () =>
    desktop.system.setTrayLabels({
      open: APP_NAME,
      quit: intl.formatToPlainString(t.SYSTEM_TRAY_QUIT_APP, { appName: APP_NAME }),
    });

  intl.onLocaleChange(label);
};
