import { accessibility } from '@discord/settings';
import { useIsMessageDisplayCompact } from './useIsMessageDisplayCompact';

/** The pixels between messages of different people. */
export const useMessageGroupSpacing = () => {
  const spacing = accessibility.use('messageGroupSpacing');
  const isCompact = useIsMessageDisplayCompact();

  return spacing ?? (isCompact ? 0 : 16);
};
