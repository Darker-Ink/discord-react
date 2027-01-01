import { getUserSetting } from '@discord/core';
import { useClientStore } from './useClientStore';

/** Whether messages are shown without avatars, with the name and the text on one line. */
export const useIsMessageDisplayCompact = () => {
  return useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'messageDisplayCompact'));
};
