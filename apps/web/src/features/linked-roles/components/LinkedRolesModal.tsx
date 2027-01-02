import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { isThemeLight, Modal, Stack, useThemeContext, type ModalRenderProps } from 'discord-mana';
import { useRoleConfigurations } from '@/features/linked-roles/hooks/useRoleConfigurations';
import { getLinkedRoles } from '@/features/linked-roles/lib/linkedRoles';
import { leaveLinkedRole } from '@/features/linked-roles/lib/leaveLinkedRole';
import { getRequirementIcons } from '@/features/linked-roles/lib/requirementIcons';
import { linkedRoleModals } from '@/features/linked-roles/modals';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';
import { helpArticle } from '@/shared/lib/helpArticle';
import { LinkedRoleRow } from './LinkedRoleRow';

interface LinkedRolesModalProps extends ModalRenderProps {
  guildId: string;
}

/** The roles that the user can get themselves, by connecting accounts. */
export const LinkedRolesModal = ({ guildId, ...props }: LinkedRolesModalProps) => {
  const { theme } = useThemeContext();
  const guild = useGuild(guildId);
  const member = useMember(guildId, useCurrentUser()?.id);
  const configurations = useRoleConfigurations(guildId);

  if (!guild || !member) {
    return null;
  }

  return (
    <Modal
      {...props}
      title={intl.string(t.CONNECTIONS_ROLES_CHANNEL_NAME)}
      subtitle={intl.format(t.CONNECTIONS_ROLES_CHANNEL_CALL_TO_ACTION_LEARN_MORE, {
        helpdeskArticleUrl: helpArticle(HelpArticle.LinkedRoles),
      })}
      actions={[]}
    >
      <Stack padding={{ top: 8 }}>
        {getLinkedRoles(guild).map((role) => (
          <LinkedRoleRow
            key={role.id}
            guild={guild}
            role={role}
            hasRole={member.roles.includes(role.id)}
            icons={getRequirementIcons(
              configurations.find(({ role_id: id }) => id === role.id),
              isThemeLight(theme) ? 'light' : 'dark',
            )}
            onConnect={() => void linkedRoleModals.getRole.open({ guildId, roleId: role.id })}
            onLeave={() => void leaveLinkedRole(guildId, role.id)}
          />
        ))}
      </Stack>
    </Modal>
  );
};
