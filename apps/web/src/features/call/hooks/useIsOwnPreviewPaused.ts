import { calls } from '@discord/settings';
import { useWindowFocused } from 'discord-mana';
import { useCurrentUser } from '@/shared/hooks/useEntities';

/** The user's own screen doesn't have to be drawn while they look at something else. */
export const useIsOwnPreviewPaused = (userId: string) => {
  const isOwn = useCurrentUser()?.id === userId;
  const isWanted = calls.use('pauseOwnStream');
  const isFocused = useWindowFocused();

  return isOwn && isWanted && !isFocused;
};
