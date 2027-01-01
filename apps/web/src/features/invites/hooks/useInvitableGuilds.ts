import { isBlockedOrIgnored, Permissions, type Guild } from '@discord/core';
import { useOrderedGuilds } from '@/features/guild-list';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

const canInvite = (guild: Guild) => {
  return client.permissions.canInGuild(guild.id, Permissions.CreateInstantInvite) || Boolean(guild.vanity_url_code);
};

/** The servers to invite someone to, other than the one that's open. There are none for apps and blocked people. */
export const useInvitableGuilds = (user: { id: string; bot?: boolean } | undefined, guildId: string | null) => {
  const currentUserId = useCurrentUser()?.id;

  const isUnwanted = useClientStore(
    'relationships',
    (state) => user !== undefined && isBlockedOrIgnored(state, user.id),
  );

  const guilds = useOrderedGuilds();

  if (!user || user.id === currentUserId || user.bot || isUnwanted) {
    return [];
  }

  return guilds.filter((guild) => guild.id !== guildId && canInvite(guild));
};
