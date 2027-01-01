import { getHighestRole, getSortedRoles, Permissions, type Guild, type Member } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CirclePlusIcon, Clickable, Menu, Text, Tooltip } from 'discord-mana';
import { RoleChip } from '@/features/mod-view/components/RoleChip';
import { renderRoleItems } from '@/features/user-menu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { InfoSection } from './InfoSection';
import styles from './InfoRoles.module.css';

/** Someone's roles, highest first, with a menu to change them. */
export const InfoRoles = ({ guild, member }: { guild: Guild; member: Member }) => {
  const canManage = useGuildPermissions(guild.id).can(Permissions.ManageRoles);
  const highest = getHighestRole(guild, member);
  const others = getSortedRoles(guild).filter(({ id }) => id !== highest?.id && member.roles.includes(id));

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <Menu navId="guild-member-roles" aria-label={intl.string(t.ROLES)} onClose={onClose} onSelect={undefined}>
      {renderRoleItems(guild, member)}
    </Menu>
  ));

  return (
    <InfoSection title={intl.string(t.ROLES)}>
      <div className={styles.roles}>
        {highest && (
          <Tooltip
            asContainer
            aria-label={intl.string(t.GUILD_MEMBER_MOD_VIEW_HIGHEST_ROLE_A11Y_LABEL)}
            text={intl.string(t.GUILD_MEMBER_MOD_VIEW_HIGHEST_ROLE)}
          >
            <div>
              <RoleChip isHighest isTinted guild={guild} role={highest} />
            </div>
          </Tooltip>
        )}

        {others.map((role) => (
          <RoleChip key={role.id} isTinted guild={guild} role={role} />
        ))}

        {canManage && (
          <Tooltip asContainer text={intl.string(t.ADD_ROLE_A11Y_LABEL)}>
            <Clickable className={styles.add} aria-label={intl.string(t.ADD_ROLE_A11Y_LABEL)} onClick={openContextMenu}>
              <CirclePlusIcon size="custom" width={20} height={20} color="currentColor" />
            </Clickable>
          </Tooltip>
        )}

        {!canManage && !highest && (
          <div className={styles.none}>
            <Text variant="body-sm/normal">{intl.string(t.CHANNEL_PERMISSIONS_NO_ROLES)}</Text>
          </div>
        )}
      </div>

      {contextMenu}
    </InfoSection>
  );
};
