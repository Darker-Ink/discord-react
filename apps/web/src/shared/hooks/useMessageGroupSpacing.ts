import { getUserSetting } from '@discord-react/core';
import { accessibility } from '@discord-react/settings';
import { useClientStore } from './useClientStore';

/** The pixels between messages of different people. */
export const useMessageGroupSpacing = () => {
  const spacing = accessibility.use('messageGroupSpacing');
  const isCompact = useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'messageDisplayCompact'));

  return spacing ?? (isCompact ? 0 : 16);
};
