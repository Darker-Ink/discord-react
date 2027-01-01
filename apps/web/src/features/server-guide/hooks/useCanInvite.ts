import { Permissions, type Guild } from '@discord/core';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

/** Everyone can share the server's own address. */
export const useCanInvite = (guild: Guild) => {
  return useGuildPermissions(guild.id).can(Permissions.CreateInstantInvite) || Boolean(guild.vanity_url_code);
};
