import { intl, t } from '@discord-react/intl';
import type { APIRole } from 'discord-api-types/v10';
import {
  DEFAULT_ROLE_COLOR_STRING,
  RoleCircle,
  Text,
  UserIcon,
  getRoleColorString,
  getRoleColorStrings,
} from 'discord-mana';
import { SearchPicker, type PickerProps } from '@/shared/components/SearchPicker';
import styles from './RolePicker.module.css';

export interface RoleOption extends Pick<APIRole, 'id' | 'name' | 'color' | 'colors'> {
  /** Shown at the end of the row when it's known. */
  memberCount?: number;
}

export interface RolePickerProps extends PickerProps<RoleOption> {
  roles: RoleOption[];

  /** Names the list for screen readers. */
  label?: string;
}

const getColor = (role: RoleOption) => getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING;

const RoleItem = ({ role }: { role: RoleOption }) => (
  <div className={styles.role}>
    <RoleCircle color={getColor(role)} colors={getRoleColorStrings(role)} />

    <Text className={styles.name} variant="body-sm/medium" lineClamp={1}>
      {role.name}
    </Text>

    {role.memberCount !== undefined && (
      <Text className={styles.count} variant="body-xs/normal" color="text-muted">
        {intl.data.formatNumber(role.memberCount)}
        <UserIcon size="xs" color="currentColor" aria-label={intl.string(t.MEMBERS)} />
      </Text>
    )}
  </div>
);

/** Picks roles. Put it in a modal's body. */
export const RolePicker = ({
  roles,
  label = intl.string(t.ROLES),
  placeholder = intl.string(t.SEARCH_ROLES),
  ...props
}: RolePickerProps) => (
  <SearchPicker
    {...props}
    items={roles}
    label={label}
    placeholder={placeholder}
    getTag={(role) => ({ label: role.name, icon: { type: 'role', color: getColor(role) } })}
    getSearchTexts={(role) => [role.name]}
    renderItem={(role) => <RoleItem role={role} />}
  />
);
