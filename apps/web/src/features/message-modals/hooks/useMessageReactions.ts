import { useMemo } from 'react';
import { getMessageReactions, type APIMessage } from 'discord-mana';
import { getReactionCount } from '@/features/message-modals/lib/reactions';
import { useLiveMessage } from './useLiveMessage';

/** A message's reactions as they are now, the ones with the most people first. */
export const useMessageReactions = (message: APIMessage) => {
  const { reactions } = useLiveMessage(message);

  return useMemo(() => {
    return getMessageReactions(reactions ?? []).toSorted((a, b) => getReactionCount(b) - getReactionCount(a));
  }, [reactions]);
};
