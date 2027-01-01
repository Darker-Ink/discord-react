import type { CallStream } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useIsOwnPreviewPaused } from './useIsOwnPreviewPaused';

/** Nothing new of a screen can be seen, or the user doesn't want to see their own. */
export const useIsStreamPaused = ({ id, userId }: CallStream) => {
  const isOwnPaused = useIsOwnPreviewPaused(userId);
  const isPaused = useClientStore('streams', ({ streams }) => streams[id]?.state === 'paused');

  return isOwnPaused || isPaused;
};
