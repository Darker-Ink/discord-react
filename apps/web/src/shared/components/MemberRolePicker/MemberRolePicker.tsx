import { OverwriteType } from 'discord-api-types/v10';
import {
  DEFAULT_ROLE_COLOR_STRING,
  ShieldUserIcon,
  Text,
  getDefaultAvatarURL,
  getRoleColorString,
  type TagGraphic,
} from 'discord-mana';
import { SearchPicker, type PickerProps } from '@/shared/components/SearchPicker';
import { UserRow } from '@/shared/components/UserRow';
import { getDisplayName, getUserTag } from '@/shared/lib/userNames';
import type { MemberOrRole, PickableRole } from './memberRoles';
import styles from './MemberRolePicker.module.css';

export interface MemberRolePickerProps extends PickerProps<MemberOrRole> {
  /** From `getPickableMembersAndRoles`. */
  items: MemberOrRole[];
}

const getColor = (role: PickableRole) => getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING;

const getTag = (item: MemberOrRole): { label: string; icon: TagGraphic } => {
  return item.type === OverwriteType.Role
    ? { label: item.role.name, icon: { type: 'role', color: getColor(item.role) } }
    : { label: getDisplayName(item.user), icon: { type: 'avatar', src: getDefaultAvatarURL(item.user, 16) } };
};

/** Typing @ first leaves the roles out. */
const getSearchTexts = (item: MemberOrRole) => {
  if (item.type === OverwriteType.Role) {
    return [item.role.name];
  }

  const names = [getDisplayName(item.user), getUserTag(item.user)];

  return [...names, ...names.map((name) => `@${name}`)];
};

const RoleItem = ({ role }: { role: PickableRole }) => (
  <div className={styles.role}>
    <ShieldUserIcon className={styles.shield} size="custom" height={20} color={getColor(role)} />

    <Text className={styles.name} variant="body-sm/medium" lineClamp={1}>
      {role.name}
    </Text>

    <Text variant="body-xs/normal" color="text-muted">
      Role
    </Text>
  </div>
);

/** Picks members and roles in one list, like for who can see a channel. */
export const MemberRolePicker = (props: MemberRolePickerProps) => (
  <SearchPicker
    {...props}
    label="Members and roles"
    getTag={getTag}
    getSearchTexts={getSearchTexts}
    renderItem={(item) =>
      item.type === OverwriteType.Role ? <RoleItem role={item.role} /> : <UserRow user={item.user} />
    }
  />
);
