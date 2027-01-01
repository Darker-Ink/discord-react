import type { Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { accessibility } from '@discord/settings';
import { clsx } from 'clsx';
import {
  Clickable,
  DEFAULT_ROLE_COLOR_STRING,
  getEnhancedColorStrings,
  getRoleColorString,
  getRoleColorStrings,
  LinkedRoleIcon,
  LockIcon,
  RoleCircle,
  RoleDot,
  Text,
  Tooltip,
  type RoleLockReason,
} from 'discord-mana';
import type { RoleActions } from '@/features/server-settings/pages/roles/hooks/useRoleActions';
import { useRoleMenu } from '@/features/server-settings/pages/roles/hooks/useRoleMenu';
import type { Sortable } from '@/shared/components/Sortable';
import styles from './RoleSidebarItem.module.css';

const RoleColor = ({ guild, role }: { guild: Guild; role: Role }) => {
  const roleStyle = accessibility.use('roleStyle');
  const color = getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING;
  const colors = getEnhancedColorStrings(guild.features, getRoleColorStrings(role));

  if (role.tags?.guild_connections !== undefined) {
    return <LinkedRoleIcon size={12} color={color} className={styles.linked} />;
  }

  return roleStyle === 'dot' ? (
    <RoleDot color={color} colors={colors} background={false} tooltip={false} />
  ) : (
    <RoleCircle color={color} colors={colors} />
  );
};

interface RoleSidebarItemProps {
  guild: Guild;
  role: Role;
  lock: RoleLockReason | null;
  isSelected: boolean;
  actions: RoleActions;
  sortable: Sortable;
  index: number;
  onSelect: () => void;
}

export const RoleSidebarItem = ({
  guild,
  role,
  lock,
  isSelected,
  actions,
  sortable,
  index,
  onSelect,
}: RoleSidebarItemProps) => {
  const { hasMenu, openContextMenu, contextMenu } = useRoleMenu(role, actions);
  const { isDropBefore, isDropAfter } = sortable.getState(index);
  const isEveryone = role.id === guild.id;
  const canMove = !lock && !isEveryone;

  return (
    <>
      <Clickable
        {...(canMove && { ...sortable.getSourceProps(index), ...sortable.getTargetProps(index) })}
        role="tab"
        aria-selected={isSelected}
        aria-label={role.name}
        className={clsx(
          styles.item,
          isSelected && styles.selected,
          isDropBefore && styles.dropBefore,
          isDropAfter && styles.dropAfter,
        )}
        onClick={onSelect}
        onContextMenu={hasMenu ? openContextMenu : undefined}
      >
        <RoleColor guild={guild} role={role} />

        {lock && (
          <Tooltip text={intl.string(lock === 'highest-role' ? t.HELP_ROLE_LOCKED_MINE : t.HELP_ROLE_LOCKED)}>
            <div className={styles.lock}>
              <LockIcon size="custom" color="currentColor" width={16} height={16} />
            </div>
          </Tooltip>
        )}

        <Text variant="body-sm/medium" color={isEveryone ? 'text-strong' : 'interactive-text-active'} lineClamp={1}>
          {role.name}
        </Text>
      </Clickable>

      {contextMenu}
    </>
  );
};
