import type { APIOverwrite } from 'discord-api-types/v10';
import { isThread, keyById } from '@core/lib';
import type { Channel } from '@core/types';

const isSame = (a: APIOverwrite | undefined, b: APIOverwrite | undefined) => {
  return BigInt(a?.allow ?? 0) === BigInt(b?.allow ?? 0) && BigInt(a?.deny ?? 0) === BigInt(b?.deny ?? 0);
};

/** Whether a channel has the same permissions as its category. An empty overwrite for @everyone is like none. */
export const isSyncedWithCategory = (channel: Channel, category: Channel) => {
  if (isThread(channel)) {
    return true;
  }

  const own = keyById(channel.permission_overwrites ?? []);
  const inherited = keyById(category.permission_overwrites ?? []);
  const ids = new Set([...Object.keys(own), ...Object.keys(inherited)]);

  return [...ids].every((id) => {
    const isBoth = id in own && id in inherited;

    return (isBoth || id === channel.guild_id) && isSame(own[id], inherited[id]);
  });
};
