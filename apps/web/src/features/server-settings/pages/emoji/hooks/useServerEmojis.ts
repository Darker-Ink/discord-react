import type { Guild } from '@discord/core';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

type State = 'loading' | 'failed' | 'loaded';

/** The server's emojis with who made them, the newest first. Undefined while they load. */
export const useServerEmojis = ({ id: guildId, emojis }: Guild) => {
  const [state, setState] = useState<State>('loading');

  // New ones come without who made them.
  const unknown = emojis.flatMap(({ id, user }) => (id && !user ? [id] : [])).join();

  useEffect(() => {
    let isCurrent = true;

    client.expressions.loadEmojiAuthors(guildId).then(
      () => isCurrent && setState('loaded'),
      () => isCurrent && setState('failed'),
    );

    return () => {
      isCurrent = false;
    };
  }, [guildId, unknown]);

  if (state === 'loading') {
    return undefined;
  }

  return state === 'failed' ? [] : emojis.filter(({ user }) => user).toReversed();
};
