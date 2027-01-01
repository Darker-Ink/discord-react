import { getHighestRole, Permissions, type Guild, type Member } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  Clickable,
  DEFAULT_ROLE_COLOR_STRING,
  getRoleColorString,
  Menu,
  MenuGroup,
  PlusSmallIcon,
  RolePill,
  Text,
  Tooltip,
} from 'discord-mana';
import { renderRoleItems } from '@/features/user-menu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import styles from './RolesCell.module.css';

/** The role's color, mostly see-through. */
const TINT_OPACITY = '27';

/** Someone's highest role, how many more there are, and a menu to change them. */
export const RolesCell = ({ guild, member }: { guild: Guild; member: Member }) => {
  const canManage = useGuildPermissions(guild.id).can(Permissions.ManageRoles);
  const highest = getHighestRole(guild, member);
  const otherCount = member.roles.length - 1;

  const renderMenu = (isViewOnly: boolean, onClose: () => void) => (
    <Menu
      navId="guild-moderation-roles"
      aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>{renderRoleItems(guild, member, { isViewOnly })}</MenuGroup>
    </Menu>
  );

  const all = useContextMenu(({ onClose }) => renderMenu(true, onClose));
  const edit = useContextMenu(({ onClose }) => renderMenu(false, onClose));

  return (
    <div className={styles.roles}>
      {highest && (
        <RolePill
          role={highest}
          guild={guild}
          className={styles.highest}
          style={{ backgroundColor: `${getRoleColorString(highest) ?? DEFAULT_ROLE_COLOR_STRING}${TINT_OPACITY}` }}
        />
      )}

      {otherCount > 0 && (
        <Clickable className={styles.button} onClick={all.openContextMenu}>
          <Tooltip text={intl.string(t.VIEW_ALL_ROLES)}>
            <Text variant="body-xs/medium" color="text-strong">
              +{otherCount.toLocaleString(intl.currentLocale)}
            </Text>
          </Tooltip>
        </Clickable>
      )}

      {canManage && (
        <Tooltip text={intl.string(t.MEMBER_SAFETY_TABLE_ADD_ROLES_TOOLTIP)}>
          <Clickable
            className={clsx(styles.button, styles.add)}
            aria-label={intl.string(t.MEMBER_SAFETY_TABLE_ADD_ROLES_TOOLTIP)}
            onClick={edit.openContextMenu}
          >
            <PlusSmallIcon size="custom" width={16} height={16} color="var(--interactive-text-default)" />
          </Clickable>
        </Tooltip>
      )}

      {all.contextMenu}
      {edit.contextMenu}
    </div>
  );
};
