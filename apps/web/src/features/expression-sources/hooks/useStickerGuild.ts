import type { Sticker } from '@discord/core';
import { useEffect, useState } from 'react';
import { isDiscoverable } from '@/features/expression-sources/lib/isDiscoverable';
import type { ExpressionGuild } from '@/features/expression-sources/lib/types';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** The server of a sticker. Discord is only asked about servers that the user isn't in, and public ones. */
export const useStickerGuild = ({ id, guild_id: guildId }: Sticker) => {
  const joinedGuild = useGuild(guildId);
  const isAsked = !joinedGuild || isDiscoverable(joinedGuild);

  /** Undefined while it loads. */
  const [publicGuild, setPublicGuild] = useState<ExpressionGuild | null>();

  useEffect(() => {
    if (!isAsked) {
      return;
    }

    let isCurrent = true;

    client.expressions
      .loadStickerGuild(id)
      .then((guild) => isCurrent && setPublicGuild(guild))
      .catch(() => isCurrent && setPublicGuild(null));

    return () => {
      isCurrent = false;
    };
  }, [id, isAsked]);

  return {
    isLoading: isAsked && publicGuild === undefined,
    guild: publicGuild ?? (joinedGuild as ExpressionGuild | undefined) ?? null,
    isJoined: joinedGuild !== undefined,
    isPublic: Boolean(publicGuild),
  };
};
