import { isClientThemeSettings, type ClientThemeSettings } from './clientTheme';

const THEMES = ['light', 'dark', 'darker', 'midnight'] as const;

export type BaseTheme = (typeof THEMES)[number];

export interface DeviceTheme {
  theme: BaseTheme;

  /** One of the color themes. */
  presetId?: number;
}

/** What to show in the light and in the dark mode of the device. */
export interface DeviceThemes {
  light: DeviceTheme;
  dark: DeviceTheme;
}

export interface FollowedDevice {
  /** Both modes have a theme that the user picked, and not only the base themes. */
  hasOwnThemes: boolean;

  /** Comes back when it's turned off. */
  previous: { theme: BaseTheme; clientTheme: ClientThemeSettings };
}

export const DEFAULT_DEVICE_THEMES: DeviceThemes = { light: { theme: 'light' }, dark: { theme: 'darker' } };

const isBaseTheme = (value: unknown) => THEMES.some((theme) => theme === value);

const isDeviceTheme = (value: DeviceTheme | undefined) =>
  isBaseTheme(value?.theme) && (value?.presetId === undefined || Number.isInteger(value.presetId));

export const isDeviceThemes = (value: unknown): value is DeviceThemes => {
  const { light, dark } = (value ?? {}) as Partial<DeviceThemes>;

  return isDeviceTheme(light) && isDeviceTheme(dark);
};

export const isFollowedDevice = (value: unknown): value is FollowedDevice | null => {
  const { hasOwnThemes, previous } = (value ?? {}) as Partial<FollowedDevice>;

  return (
    value === null ||
    (typeof hasOwnThemes === 'boolean' && isBaseTheme(previous?.theme) && isClientThemeSettings(previous?.clientTheme))
  );
};
