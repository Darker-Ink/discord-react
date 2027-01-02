import type { CheckedRequirement, Guild, Role, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ButtonColors, LegacyButton, Text } from 'discord-mana';
import { linkedRoleModals } from '@/features/linked-roles/modals';
import { groupRequirements } from '@/features/linked-roles/lib/requirementGroups';
import { openFullProfile } from '@/features/user-profile/lib/openFullProfile';
import { useCurrentUser, useMember } from '@/shared/hooks/useEntities';
import { MetRequirements } from './MetRequirements';
import styles from './LinkedRolePopout.module.css';

interface LinkedRolePopoutProps {
  guild: Guild;
  role: Role;

  /** Who has the role. */
  user: User;

  /** Each list is enough by itself. */
  requirements: CheckedRequirement[][];

  onClose: () => void;
}

const getHeading = (requirements: CheckedRequirement[][]) => {
  if (requirements.length > 1) {
    return intl.format(t.CONNECTIONS_ROLE_POPOUT_HEADER_OR, {});
  }

  return requirements[0]?.length === 1
    ? intl.string(t.CONNECTIONS_ROLE_POPOUT_HEADER_ONE)
    : intl.format(t.CONNECTIONS_ROLE_POPOUT_HEADER_ALL, {});
};

/** The accounts that someone connected to get a role. */
export const LinkedRolePopout = ({ guild, role, user, requirements, onClose }: LinkedRolePopoutProps) => {
  const hasRole = useMember(guild.id, useCurrentUser()?.id)?.roles.includes(role.id) ?? false;

  const showConnections = () => {
    openFullProfile(user, guild.id, { showsConnections: true });
    onClose();
  };

  return (
    <div className={styles.popout}>
      <div className={styles.header}>
        <Text variant="body-xs/normal" color="text-default" className={styles.heading}>
          {getHeading(requirements)}
        </Text>
      </div>

      <div className={styles.accounts}>
        {groupRequirements(requirements).map((group) => (
          <MetRequirements key={group.key} group={group} />
        ))}
      </div>

      <div className={styles.buttons}>
        {!hasRole && (
          <LegacyButton onClick={() => void linkedRoleModals.list.open({ guildId: guild.id })}>
            {intl.string(t.CONNECTIONS_ROLE_POPOUT_GET_ROLES)}
          </LegacyButton>
        )}

        <LegacyButton color={ButtonColors.PRIMARY} onClick={showConnections}>
          {intl.string(t.CONNECTIONS_ROLE_POPOUT_VIEW_CONNECTIONS)}
        </LegacyButton>
      </div>
    </div>
  );
};
