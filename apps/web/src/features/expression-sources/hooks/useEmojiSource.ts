import type { EmojiSource } from '@discord/core';
import { useEffect, useState } from 'react';
import { isDiscoverable } from '@/features/expression-sources/lib/isDiscoverable';
import type { ExpressionGuild } from '@/features/expression-sources/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** Where a custom emoji is from. Discord is only asked about servers that the user isn't in, and public ones. */
export const useEmojiSource = (emojiId: string) => {
  const guildId = useClientStore('expressions', ({ emojis }) => emojis[emojiId]?.guildId);
  const joinedGuild = useGuild(guildId);
  const isAsked = !joinedGuild || isDiscoverable(joinedGuild);

  /** Undefined while it loads. */
  const [source, setSource] = useState<EmojiSource | null>();

  useEffect(() => {
    if (!isAsked) {
      return;
    }

    let isCurrent = true;

    void client.expressions.loadEmojiSource(emojiId).then((loaded) => isCurrent && setSource(loaded));

    return () => {
      isCurrent = false;
    };
  }, [emojiId, isAsked]);

  const publicGuild = source?.type === 'GUILD' ? source.guild : null;

  return {
    isLoading: isAsked && source === undefined,
    source: source ?? null,
    guild: (publicGuild ?? joinedGuild ?? null) as ExpressionGuild | null,
    isJoined: joinedGuild !== undefined,
  };
};
