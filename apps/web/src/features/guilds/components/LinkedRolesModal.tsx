import type { APIRole } from 'discord-api-types/v10';
import { Modal, Stack, isThemeLight, useThemeContext, type ModalRenderProps } from 'discord-mana';
import { HelpLink } from '@/shared/components/ExternalLink';
import { client } from '@/shared/lib/client';
import { getRequirementIcons, type LinkedRoleRequirements } from '@/features/guilds/lib/linkedRoles';
import { LinkedRoleRow } from './LinkedRoleRow';

interface LinkedRolesModalProps extends ModalRenderProps {
  guildId: string;

  /** The server's roles, from the highest to the lowest. */
  roles: APIRole[];

  memberRoleIds: string[];
  requirements: LinkedRoleRequirements[];

  /** Starts connecting what the role needs. */
  onConnect?: (roleId: string) => void;
}

export const LinkedRolesModal = ({
  guildId,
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
          <HelpLink article="8063233404823">Learn more</HelpLink>.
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
            onLeave={() => void client.roles.unclaim(guildId, role.id)}
          />
        ))}
      </Stack>
    </Modal>
  );
};
