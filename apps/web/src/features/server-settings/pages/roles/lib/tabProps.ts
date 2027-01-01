import type { Guild, Role } from '@discord/core';
import type { RoleHeaderProps } from '@/features/server-settings/pages/roles/components/RoleHeader';

/** What every tab of the role editor gets. */
export interface RoleTabProps {
  guild: Guild;

  /** With the changes that aren't saved yet. */
  role: Role;

  /** The user can look at it, but not change it. */
  isLocked: boolean;

  isNameFocused?: boolean;
  header: RoleHeaderProps;
}
