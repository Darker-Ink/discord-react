import { Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { DiscordPermissionFlags, type DiscordPermissionName } from 'discord-mana';
import { getPermissionName } from '@/features/server-settings/pages/audit-log/lib/permissionNames';
import { usePermissionSections } from '@/features/server-settings/pages/roles/hooks/usePermissionSections';
import { PERMISSION_KEYS } from '@/shared/lib/permissionNames';

/** Names the permissions, split by whether they're in `permissions`. They're called like on the page of the roles. */
export const usePermissionNames = (guild: Guild, permissions: bigint) => {
  const sections = usePermissionSections(guild);

  const names = new Map<bigint, string>(
    sections.flatMap((section) => {
      return section.permissions.map(
        ({ id, title }) => [DiscordPermissionFlags[id as DiscordPermissionName], title] as const,
      );
    }),
  );

  const granted: string[] = [];
  const denied: string[] = [];

  for (const key of PERMISSION_KEYS) {
    const bit = Permissions[key];
    const list = (permissions & bit) === bit ? granted : denied;

    list.push(names.get(bit) ?? getPermissionName(key, 'role') ?? intl.string(t.VIEW_CREATOR_MONETIZATION_ANALYTICS));
  }

  return { granted, denied };
};
