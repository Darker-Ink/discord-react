import { appearance, type BaseTheme, type DeviceThemes } from '@discord/settings';
import { isThemeLight } from 'discord-mana';
import { useSyncExternalStore } from 'react';

export type DeviceMode = keyof DeviceThemes;

const darkMode = matchMedia('(prefers-color-scheme: dark)');

const getDeviceMode = (): DeviceMode => (darkMode.matches ? 'dark' : 'light');

const toMode = (theme: BaseTheme): DeviceMode => (isThemeLight(theme) ? 'light' : 'dark');

const applyDeviceTheme = () => {
  const followed = appearance.get('followedDevice');

  if (!followed) {
    return;
  }

  const { theme, presetId } = appearance.get('deviceThemes')[getDeviceMode()];

  appearance.set('theme', theme);
  appearance.set('clientTheme', followed.hasOwnThemes ? { backgroundGradientPresetId: presetId } : {});
};

const watchDeviceMode = (onChange: () => void) => {
  darkMode.addEventListener('change', onChange);

  return () => darkMode.removeEventListener('change', onChange);
};

export const useDeviceMode = () => useSyncExternalStore(watchDeviceMode, getDeviceMode);

export const startDeviceTheme = () => {
  watchDeviceMode(applyDeviceTheme);
  applyDeviceTheme();
};

/** What to go back to when the device isn't followed any more. */
const getPrevious = () =>
  appearance.get('followedDevice')?.previous ?? {
    theme: appearance.get('theme'),
    clientTheme: appearance.get('clientTheme'),
  };

/** "Sync with computer", with the light theme and the last dark one. */
export const followDevice = () => {
  appearance.set('followedDevice', { hasOwnThemes: false, previous: getPrevious() });
  applyDeviceTheme();
};

export const setDeviceTheme = (mode: DeviceMode, theme: DeviceThemes[DeviceMode]) => {
  appearance.set('deviceThemes', { ...appearance.get('deviceThemes'), [mode]: theme });
  applyDeviceTheme();
};

/** The dark theme that comes back in the evening is the last one that was picked. */
export const rememberDarkTheme = (theme: BaseTheme) => {
  if (!isThemeLight(theme)) {
    setDeviceTheme('dark', { ...appearance.get('deviceThemes').dark, theme });
  }
};

/** "Same as Device Theme". It starts with the theme there is, and gives the account's theme back when it's off. */
export const setFollowsWithOwnThemes = (isFollowing: boolean) => {
  const { theme, clientTheme } = getPrevious();

  if (!isFollowing) {
    appearance.reset('followedDevice');
    appearance.set('theme', theme);
    appearance.set('clientTheme', clientTheme);

    return;
  }

  appearance.set('syncTheme', false);

  if (appearance.get('deviceThemes') === appearance.settings.deviceThemes.default) {
    setDeviceTheme(toMode(theme), { theme, presetId: clientTheme.backgroundGradientPresetId });
  }

  appearance.set('followedDevice', { hasOwnThemes: true, previous: { theme, clientTheme } });
  applyDeviceTheme();
};

export const useHasOwnDeviceThemes = () => appearance.use('followedDevice')?.hasOwnThemes ?? false;
