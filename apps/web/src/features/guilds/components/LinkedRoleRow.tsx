import { intl, t } from '@discord/i18n';
import type { APIRole } from 'discord-api-types/v10';
import clsx from 'clsx';
import {
  CheckmarkSmallIcon,
  Clickable,
  LinkedRoleIcon,
  Mask,
  MaskIDs,
  Menu,
  MenuGroup,
  MenuItem,
  Text,
  int2hex,
} from 'discord-mana';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import styles from './LinkedRoleRow.module.css';

interface LinkedRoleRowProps {
  role: APIRole & { description?: string | null };
  hasRole: boolean;

  /** Logos of what the role needs. */
  icons: string[];

  onConnect: () => void;
  onLeave: () => void;
}

const MAX_ICONS = 3;
const ICON_SIZE = 24;

export const LinkedRoleRow = ({ role, hasRole, icons, onConnect, onLeave }: LinkedRoleRowProps) => {
  const shownIcons = icons.slice(0, icons.length > MAX_ICONS ? MAX_ICONS - 1 : MAX_ICONS);

  const hiddenCount = icons.length - shownIcons.length;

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
            <CheckmarkSmallIcon size="custom" width={20} height={20} color="currentColor" />
          </span>
        )}

        <LinkedRoleIcon color={role.color ? int2hex(role.color) : undefined} size={24} />

        <div className={styles.nameContainer}>
          <Text className={styles.name} variant="body-md/medium" color="text-strong">
            {role.name}
          </Text>

          <Text className={styles.description} variant="body-xs/normal" color="text-default">
            {role.description}
          </Text>
        </div>

        <div className={styles.icons}>
          {shownIcons.map((icon, index) => {
            const image = <img key={icon} className={styles.icon} src={icon} alt="" />;

            if (index === shownIcons.length - 1 && !hiddenCount) {
              return image;
            }

            // They overlap a little, with a gap around the one in front.
            return (
              <Mask
                key={icon}
                className={styles.overlappedIcon}
                mask={MaskIDs.VOICE_USER_SUMMARY_ITEM}
                width={ICON_SIZE}
                height={ICON_SIZE}
              >
                {image}
              </Mask>
            );
          })}

          {hiddenCount > 0 && <span className={styles.more}>+{hiddenCount}</span>}
        </div>
      </Clickable>

      {contextMenu}
    </>
  );
};
