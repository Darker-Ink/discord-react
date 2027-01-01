import { calls } from '@discord/settings';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useIsWindowFocused } from '@/shared/hooks/useIsWindowFocused';

/** The user's own screen doesn't have to be drawn while they look at something else. */
export const useIsOwnPreviewPaused = (userId: string) => {
  const isOwn = useCurrentUser()?.id === userId;
  const isWanted = calls.use('pauseOwnStream');
  const isFocused = useIsWindowFocused();

  return isOwn && isWanted && !isFocused;
};
