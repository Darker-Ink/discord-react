import { intl, t } from '@discord-react/intl';
import { OverwriteType } from 'discord-api-types/v10';
import clsx from 'clsx';
import {
  Avatar,
  CheckmarkSmallBoldIcon,
  Clickable,
  DEFAULT_ROLE_COLOR_STRING,
  ShieldUserIcon,
  Text,
  getDefaultAvatarURL,
  getRoleColorString,
  useListItem,
} from 'discord-mana';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/names';
import type { MemberOrRole, PickableRole } from './audience';
import styles from './AudienceRow.module.css';

const Checkbox = ({ isChecked }: { isChecked: boolean }) => (
  <div className={clsx(styles.checkbox, { [styles.checked]: isChecked })}>
    <CheckmarkSmallBoldIcon size="sm" color="currentColor" aria-hidden />
  </div>
);

const RoleName = ({ role }: { role: PickableRole }) => (
  <>
    <ShieldUserIcon size="custom" height={20} color={getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING} />

    <Text className={styles.name} variant="body-sm/medium">
      {role.name}
    </Text>
  </>
);

const MemberName = ({ user }: { user: Person }) => (
  <>
    <Avatar src={getDefaultAvatarURL(user, 24)} size="SIZE_24" aria-label="" />

    <Text className={styles.name} variant="body-sm/normal">
      {getDisplayName(user)}
    </Text>

    <Text className={styles.username} variant="body-sm/normal" color="text-muted" aria-hidden>
      {getUserTag(user)}
    </Text>
  </>
);

interface AudienceRowProps {
  item: MemberOrRole;

  /** For `aria-activedescendant`. */
  id: string;

  isActive: boolean;
  isSelected: boolean;
  isDisabled: boolean;
  onHover: () => void;
  onClick: () => void;
}

export const AudienceRow = ({ item, id, isActive, isSelected, isDisabled, onHover, onClick }: AudienceRowProps) => {
  const listItemProps = useListItem(id);
  const isRole = item.type === OverwriteType.Role;

  return (
    <Clickable
      {...listItemProps}
      id={id}
      role="option"
      className={clsx(styles.row, { [styles.active]: isActive })}
      aria-selected={isSelected}
      aria-disabled={isDisabled}
      onMouseEnter={onHover}
      onClick={isDisabled ? undefined : onClick}
    >
      <div className={clsx(styles.content, { [styles.locked]: isDisabled })}>
        <Checkbox isChecked={isSelected} />
        {isRole ? <RoleName role={item.role} /> : <MemberName user={item.user} />}
      </div>

      {isRole && (
        <Text variant="body-xs/normal" color="text-muted">
          {intl.string(t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_ROW_ROLE)}
        </Text>
      )}
    </Clickable>
  );
};
