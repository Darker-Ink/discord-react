import { intl, t } from '@discord/i18n';
import { category, custom, toggle } from '@/features/settings/lib/nodes/define';
import { HardwareAcceleration } from '@/features/settings/pages/system/components/HardwareAcceleration';
import { loadSystemSettings, systemSetting, useSystemSetting } from './systemSettings';

const platform = window.desktop?.platform;

const openOnStartup = toggle({
  key: 'os_open_on_startup',
  title: t.USER_SETTINGS_OPEN_ON_STARTUP_TITLE,
  ...systemSetting('opensOnStartup'),
});

const startsMinimized = systemSetting('startsMinimized');

const startMinimized = toggle({
  key: 'os_start_minimized',
  title: t.USER_SETTINGS_START_MINIMIZED_TITLE,
  description: t.USER_SETTINGS_START_MINIMIZED_SUBTITLE,
  useIsShown: () => platform === 'win32',
  useIsDisabled: () => !useSystemSetting('opensOnStartup'),
  setValue: startsMinimized.setValue,

  useValue: () => {
    const isOn = startsMinimized.useValue();

    return useSystemSetting('opensOnStartup') && isOn;
  },
});

const minimizeToTray = toggle({
  key: 'os_minimize_to_tray',
  title: t.USER_SETTINGS_MINIMIZE_TO_TRAY_TITLE,
  description: t.USER_SETTINGS_MINIMIZE_TO_TRAY_SUBTITLE,
  ...systemSetting('minimizesToTray'),
});

const hardwareAcceleration = custom({
  key: 'hardware_acceleration',
  getSearchTerms: () => [intl.string(t.HARDWARE_ACCELERATION_ENABLE), intl.string(t.HARDWARE_ACCELERATION_DESCRIPTION)],
  Component: HardwareAcceleration,
});

/** Discord has none of these on a Mac. */
export const generalCategory = category({
  key: 'system_general_category',
  title: t.SYSTEM_GENERAL,
  useIsShown: () => platform === 'win32' || platform === 'linux',
  onShow: loadSystemSettings,
  items: [openOnStartup, startMinimized, minimizeToTray, hardwareAcceleration],
});
