import type { APIRole } from 'discord-api-types/v10';
import { Anchor, Modal, Stack, isThemeLight, useThemeContext, type ModalRenderProps } from 'discord-mana';
import { getRequirementIcons, type LinkedRoleRequirements } from '@/features/guilds/lib/linkedRoles';
import { helpArticle } from '@/shared/lib/helpArticle';
import { LinkedRoleRow } from './LinkedRoleRow';

interface LinkedRolesModalProps extends ModalRenderProps {
  /** The server's roles, from the highest to the lowest. */
  roles: APIRole[];

  memberRoleIds: string[];
  requirements: LinkedRoleRequirements[];

  /** Starts connecting what the role needs. */
  onConnect?: (roleId: string) => void;
}

export const LinkedRolesModal = ({
  roles,
  memberRoleIds,
  requirements,
  onConnect,
  ...modalProps
}: LinkedRolesModalProps) => {
  const { theme } = useThemeContext();
  const logoVariant = isThemeLight(theme) ? 'light' : 'dark';

  // Discord sends null here for the roles that need a connection, and leaves it out for the others.
  const linkedRoles = roles.filter(({ tags }) => tags?.guild_connections === null);

  return (
    <Modal
      {...modalProps}
      title="Linked Roles"
      subtitle={
        <>
          Connect your accounts or apps to get Linked Roles in this server.{' '}
          <Anchor href={helpArticle('8063233404823')} target="_blank">
            Learn more
          </Anchor>
          .
        </>
      }
    >
      <Stack gap={16} padding={{ top: 8 }}>
        {linkedRoles.map((role) => (
          <LinkedRoleRow
            key={role.id}
            role={role}
            hasRole={memberRoleIds.includes(role.id)}
            icons={getRequirementIcons(
              requirements.find(({ role_id }) => role_id === role.id),
              logoVariant,
            )}
            onConnect={() => onConnect?.(role.id)}
          />
        ))}
      </Stack>
    </Modal>
  );
};
