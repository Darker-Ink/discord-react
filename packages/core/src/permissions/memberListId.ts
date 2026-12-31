import { PermissionFlagsBits, type APIOverwrite } from 'discord-api-types/v10';
import { murmurHash } from '@core/lib/murmurHash';
import type { Channel, Guild } from '@core/types';

const EVERYONE = 'everyone';

const includesView = (permissions: string | undefined) =>
  Boolean(BigInt(permissions ?? 0) & PermissionFlagsBits.ViewChannel);

const describe = ({ id, allow, deny }: APIOverwrite) => {
  if (includesView(allow)) {
    return [`allow:${id}`];
  }

  return includesView(deny) ? [`deny:${id}`] : [];
};

/** The member list of a channel. It's made from who can see the channel, the same way Discord does it. */
export const getMemberListId = (guild: Guild, { permission_overwrites: overwrites = [] }: Channel) => {
  // The @everyone role has the server's id.
  const canEveryoneView = includesView(guild.roles[guild.id]?.permissions);

  if (canEveryoneView && !overwrites.some(({ deny }) => includesView(deny))) {
    return EVERYONE;
  }

  return String(murmurHash(overwrites.flatMap(describe).sort().join(',')));
};
