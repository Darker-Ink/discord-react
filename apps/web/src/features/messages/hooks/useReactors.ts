import type { Message, User } from '@discord-react/core';
import { ReactionType, type MessageReaction } from 'discord-mana';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

/** One more than what's shown, since the user hides some people. */
const LIMIT = 5;

/** Some of the people who reacted. Null while they're loading. */
export const useReactors = (message: Message, { emoji, type, count, burstCount }: MessageReaction): User[] | null => {
  const [reactors, setReactors] = useState<User[] | null>(null);
  const isBurst = type === ReactionType.BURST;

  useEffect(() => {
    let isCurrent = true;

    client.messages
      .getReactors(message, emoji, LIMIT, isBurst)
      .then((users) => isCurrent && setReactors(users))
      .catch(() => isCurrent && setReactors([]));

    return () => {
      isCurrent = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the counts say when someone else reacted.
  }, [message.id, emoji.id, emoji.name, isBurst, count, burstCount]);

  return reactors;
};
