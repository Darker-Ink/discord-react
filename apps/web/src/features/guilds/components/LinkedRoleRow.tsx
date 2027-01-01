import { intl, t } from '@discord-react/intl';
import type { APIRole } from 'discord-api-types/v10';
import clsx from 'clsx';
import { CheckmarkSmallIcon, Clickable, LinkedRoleIcon, Menu, MenuGroup, MenuItem, Text, int2hex } from 'discord-mana';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import styles from './LinkedRoleRow.module.css';

interface LinkedRoleRowProps {
  role: APIRole;
  hasRole: boolean;

  /** Logos of what the role needs. */
  icons: string[];

  onConnect: () => void;
  onLeave: () => void;
}

const MAX_ICONS = 3;

export const LinkedRoleRow = ({ role, hasRole, icons, onConnect, onLeave }: LinkedRoleRowProps) => {
  const shownIcons = icons.slice(0, icons.length > MAX_ICONS ? MAX_ICONS - 1 : MAX_ICONS);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <Menu
      navId="linked-role"
      aria-label={intl.string(t.CONNECTIONS_ROLES_CHANNEL_LEAVE_VERIFIED_ROLE)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        <MenuItem
          id="leave"
          label={intl.string(t.CONNECTIONS_ROLES_CHANNEL_LEAVE_VERIFIED_ROLE)}
          color="danger"
          action={onLeave}
        />
      </MenuGroup>
    </Menu>
  ));

  return (
    <>
      <Clickable
        className={clsx(styles.role, { [styles.owned]: hasRole })}
        onClick={hasRole ? undefined : onConnect}
        onContextMenu={hasRole ? openContextMenu : undefined}
      >
        {hasRole && (
          <span className={styles.checkmark}>
            <CheckmarkSmallIcon size="xs" color="currentColor" />
          </span>
        )}

        <LinkedRoleIcon color={role.color ? int2hex(role.color) : undefined} size={24} />

        <Text className={styles.name} variant="body-md/medium" color="text-strong" lineClamp={1}>
          {role.name}
        </Text>

        <div className={styles.icons}>
          {shownIcons.map((icon) => (
            <img key={icon} className={styles.icon} src={icon} alt="" />
          ))}

          {icons.length > shownIcons.length && <span className={styles.more}>+{icons.length - shownIcons.length}</span>}
        </div>
      </Clickable>

      {contextMenu}
    </>
  );
};
