import type { Guild } from '@discord/core';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

/** The server's stickers with who made them. Undefined while they load. */
export const useServerStickers = ({ id: guildId, stickers }: Guild) => {
  const [isLoaded, setLoaded] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    client.expressions.loadStickerAuthors(guildId).then(
      () => isCurrent && setLoaded(true),
      () => {},
    );

    return () => {
      isCurrent = false;
    };
  }, [guildId]);

  return isLoaded ? stickers : undefined;
};
