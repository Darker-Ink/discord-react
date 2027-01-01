import { useUserProfileActions } from './UserProfileActions';
import { UserProfileRoleList } from './UserProfileRoleList';
import type { UserProfileData } from './useUserProfileData';

/** Whether there are roles to show, or the viewer can give some. */
export const useHasRoles = ({ guild, member, roles }: UserProfileData) => {
  const { canGiveRoles = false } = useUserProfileActions();
  return guild != null && (roles.length > 0 || (canGiveRoles && member != null));
};

interface ProfileRolesProps {
  data: UserProfileData;
  isCollapsible?: boolean;
}

/** Someone's roles in the server that their profile was opened in. */
export const ProfileRoles = ({ data: { user, guild, roles }, isCollapsible = false }: ProfileRolesProps) => {
  const { Roles } = useUserProfileActions();
  if (guild == null) {
    return null;
  }
  return Roles != null ? (
    <Roles user={user} guild={guild} roles={roles} isCollapsible={isCollapsible} />
  ) : (
    <UserProfileRoleList guild={guild} roles={roles} isCollapsible={isCollapsible} />
  );
};

ProfileRoles.displayName = 'UserProfileRoles';
