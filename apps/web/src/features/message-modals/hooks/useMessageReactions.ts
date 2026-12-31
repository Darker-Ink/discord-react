import { useMemo, useState } from 'react';
import { ReactionType, getMessageReactions, type APIMessage, type MessageReaction } from 'discord-mana';
import { getReactionCount, getReactionKey } from '@/features/message-modals/lib/reactions';

const withoutOne = (reaction: MessageReaction): MessageReaction => {
  return reaction.type === ReactionType.BURST
    ? { ...reaction, burstCount: reaction.burstCount - 1 }
    : { ...reaction, count: reaction.count - 1 };
};

/** A message's reactions, the ones with the most people first. Counts down when one is removed here. */
export const useMessageReactions = (message: APIMessage, onEmpty: () => void) => {
  const [reactions, setReactions] = useState(() => getMessageReactions(message.reactions ?? []));

  const sorted = useMemo(() => reactions.toSorted((a, b) => getReactionCount(b) - getReactionCount(a)), [reactions]);

  const removeOne = (removed: MessageReaction) => {
    const remaining = reactions
      .map((reaction) => (getReactionKey(reaction) === getReactionKey(removed) ? withoutOne(reaction) : reaction))
      .filter((reaction) => getReactionCount(reaction) > 0);

    setReactions(remaining);

    if (remaining.length === 0) {
      onEmpty();
    }
  };

  return { reactions: sorted, removeOne };
};
