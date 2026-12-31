import { getAccountTheme, hasNitroFeature } from '@discord-react/core';
import { appearance } from '@discord-react/settings';
import { client } from '@/shared/lib/client';

const canSaveColorThemes = () => hasNitroFeature(client.stores.currentUser.getState().user, 'colorThemes');

const hasColorTheme = () => {
  const { backgroundGradientPresetId, customUserThemeSettings } = appearance.get('clientTheme');

  return backgroundGradientPresetId !== undefined || customUserThemeSettings !== undefined;
};

/** A color theme that the account can't have, only this device. */
const hasLocalTheme = () => appearance.get('localColorThemes') && hasColorTheme() && !canSaveColorThemes();

const applyAccountTheme = () => {
  const accountTheme = getAccountTheme(client.stores.userSettings.getState().settings);

  if (!accountTheme || !appearance.get('syncTheme') || hasLocalTheme()) {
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

  appearance.subscribe('syncTheme', applyAccountTheme);
};

/** Saves the picked theme to the account. */
export const saveTheme = () => {
  const isLoggedIn = client.stores.currentUser.getState().user !== null;

  if (!isLoggedIn || !appearance.get('syncTheme') || (hasColorTheme() && !canSaveColorThemes())) {
    return;
  }

  const { backgroundGradientPresetId: presetId, customUserThemeSettings: custom } = appearance.get('clientTheme');

  void client.settings.setTheme({ theme: appearance.get('theme'), presetId, custom });
};
