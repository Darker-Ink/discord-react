import { Permissions } from '@discord/core';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

/** Any of them is enough. */
const MOD_VIEW_PERMISSIONS = [
  Permissions.Administrator,
  Permissions.ManageGuild,
  Permissions.BanMembers,
  Permissions.KickMembers,
  Permissions.ModerateMembers,
  Permissions.ManageRoles,
  Permissions.ManageNicknames,
];

export const useCanOpenModView = (guildId: string | null) => {
  return useGuildPermissions(guildId ?? '').canAny(...MOD_VIEW_PERMISSIONS);
};
