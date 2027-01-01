import { Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, ShieldLockIcon, Text, Tooltip } from 'discord-mana';
import { RoleChip } from '@/features/mod-view/components/RoleChip';
import type { GrantedPermission } from '@/features/mod-view/hooks/useGrantedPermissions';
import { openServerSettings } from '@/features/server-settings';
import { openRole } from '@/features/server-settings/pages/roles/lib/openRole';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import styles from './PermissionCard.module.css';

/** What someone can do, and who let them. */
export const PermissionCard = ({ guild, permission }: { guild: Guild; permission: GrantedPermission }) => {
  const { title, description, category, roles, isFromOwnership, isElevated, isForModerators } = permission;
  const canManage = useGuildPermissions(guild.id).can(Permissions.ManageRoles);

  const showRole = (roleId: string) => {
    openServerSettings(guild.id, 'roles');
    openRole(roleId);
  };

  return (
    <div className={clsx(styles.card, isElevated && styles.elevated)}>
      <div className={styles.header}>
        <div>
          <Text variant="body-md/medium" color="text-strong">
            {title}
          </Text>

          <div className={styles.category}>
            <Text variant="body-xs/normal" color="text-muted">
              {category}
            </Text>

            {(isElevated || isForModerators) && <span className={styles.dot} aria-hidden />}

            {isElevated && (
              <Tooltip text={intl.string(t.GUILD_MEMBER_MOD_VIEW_ELEVATED_PERMISSION_TOOLTIP)}>
                <div className={styles.mark}>
                  <ShieldLockIcon size="custom" width={12} height={12} color="var(--text-brand)" />

                  <Text variant="body-xs/normal" color="text-brand">
                    {intl.string(t.GUILD_MEMBER_MOD_VIEW_ELEVATED_PERMISSION)}
                  </Text>
                </div>
              </Tooltip>
            )}

            {!isElevated && isForModerators && (
              <Text variant="body-xs/normal" color="text-muted">
                {intl.string(t.GUILD_MEMBER_MOD_VIEW_MOD_PERMISSION)}
              </Text>
            )}
          </div>
        </div>

        <Text variant="body-sm/medium" color="text-default">
          {intl.format(t.GUILD_MEMBER_MOD_VIEW_ROLE_COUNT, { roleCount: roles.length + Number(isFromOwnership) })}
        </Text>
      </div>

      <Text variant="body-sm/normal" color="text-subtle">
        {description}
      </Text>

      <div className={styles.roles}>
        {roles.map((role) => {
          const canOpen = canManage && role.id !== guild.id;

          return (
            <Clickable
              key={role.id}
              className={canOpen ? styles.editable : undefined}
              onClick={canOpen ? () => showRole(role.id) : undefined}
            >
              <RoleChip guild={guild} role={role} />
            </Clickable>
          );
        })}

        {isFromOwnership && (
          <div className={styles.owner}>
            <Text variant="body-xs/medium" color="text-default">
              {intl.string(t.GUILD_OWNER)}
            </Text>
          </div>
        )}
      </div>
    </div>
  );
};
