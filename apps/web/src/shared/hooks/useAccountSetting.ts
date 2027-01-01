import { getUserSetting, type UserSettingName } from '@discord/core';
import { useClientStore } from './useClientStore';

/** A setting of the account, which is the same on every device. */
export const useAccountSetting = <Name extends UserSettingName>(name: Name) => {
  return useClientStore('userSettings', ({ settings }) => getUserSetting(settings, name));
};
