import { getAccountTheme, hasNitroFeature } from '@discord/core';
import { appearance, themes } from '@discord/settings';
import { client } from '@/shared/lib/client';
import { startDeviceTheme } from './deviceTheme';

const canSaveColorThemes = () => hasNitroFeature(client.stores.currentUser.getState().user, 'colorThemes');

const hasColorTheme = () => {
  const { backgroundGradientPresetId, customUserThemeSettings } = appearance.get('clientTheme');

  return backgroundGradientPresetId !== undefined || customUserThemeSettings !== undefined;
};

/** A color theme that the account can't have, only this device. */
const hasLocalTheme = () => themes.get('localColorThemes') && hasColorTheme() && !canSaveColorThemes();

const applyAccountTheme = () => {
  const accountTheme = getAccountTheme(client.stores.userSettings.getState().settings);

  if (!accountTheme || !appearance.get('syncTheme') || appearance.get('followedDevice') || hasLocalTheme()) {
    return;
  }

  const { theme, presetId, custom } = accountTheme;

  appearance.set('theme', theme);
  appearance.set('clientTheme', { backgroundGradientPresetId: presetId, customUserThemeSettings: custom });
};

/** Follows the theme of the account, also when it's changed on another device. */
export const startThemeSync = () => {
  client.stores.userSettings.subscribe(({ settings }, { settings: previous }) => {
    if (settings?.appearance !== previous?.appearance) {
      applyAccountTheme();
    }
  });

  startDeviceTheme();
};

/** Saves the picked theme to the account. */
export const saveTheme = () => {
  const isLoggedIn = client.stores.currentUser.getState().user !== null;

  if (!isLoggedIn || !appearance.get('syncTheme') || (hasColorTheme() && !canSaveColorThemes())) {
    return;
  }

  const { backgroundGradientPresetId: presetId, customUserThemeSettings: custom } = appearance.get('clientTheme');

  client.settings.setTheme({ theme: appearance.get('theme'), presetId, custom });
};

/** Turning it on gives the other devices the theme of this one. */
export const setThemeSync = (isSynced: boolean) => {
  appearance.set('syncTheme', isSynced);
  saveTheme();
};
