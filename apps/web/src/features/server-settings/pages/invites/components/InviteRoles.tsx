import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Clickable,
  getRoleColorString,
  Menu,
  MenuGroup,
  MenuItem,
  RoleCircle,
  RoleDot,
  RolePill,
  Text,
  Tooltip,
} from 'discord-mana';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { getRoleDot } from '@/shared/lib/getRoleDot';
import { accessibility } from '@discord/settings';
import styles from './InviteRoles.module.css';

const RolesMenu = ({ roles, onClose }: { roles: Role[]; onClose: () => void }) => {
  const roleStyle = accessibility.use('roleStyle');

  return (
    <Menu navId="invite-roles-menu" aria-label={intl.string(t.ROLES)} onClose={onClose}>
      <MenuGroup>
        {roles.map((role) => (
          <MenuItem
            key={role.id}
            id={role.id}
            label={role.name}
            leadingAccessory={getRoleDot(role, roleStyle === 'dot' ? RoleDot : RoleCircle)}
          />
        ))}
      </MenuGroup>
    </Menu>
  );
};

/** The roles that people get with an invite. */
export const InviteRoles = ({ guildId, roles }: { guildId: string; roles: Role[] }) => {
  const { openContextMenu, contextMenu } = useContextMenu((props) => <RolesMenu {...props} roles={roles} />);
  const [first, ...others] = roles;

  return (
    first && (
      <div className={styles.roles}>
        <RolePill
          role={first}
          guildId={guildId}
          className={styles.first}
          style={{
            backgroundColor: `color-mix(in srgb, ${getRoleColorString(first) ?? 'var(--primary-300)'} 15.3%, transparent)`,
          }}
          textVariant="body-xs/medium"
        />

        {others.length > 0 && (
          <Clickable className={styles.others} onClick={openContextMenu}>
            <Tooltip text={intl.string(t.VIEW_ALL_ROLES)}>
              <Text variant="body-xs/medium" color="text-strong">
                +{others.length.toLocaleString(intl.currentLocale)}
              </Text>
            </Tooltip>
          </Clickable>
        )}

        {contextMenu}
      </div>
    )
  );
};
