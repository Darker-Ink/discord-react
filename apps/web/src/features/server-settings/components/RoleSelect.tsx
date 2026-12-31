import {
  DEFAULT_ROLE_COLOR_STRING,
  RoleCircle,
  SearchableSelect,
  getRoleColorString,
  getRoleColorStrings,
  type SearchableSelectProps,
} from 'discord-mana';
import type { RoleOption } from '@/shared/components/RolePicker';

interface RoleSelectProps extends Pick<SearchableSelectProps, 'label' | 'hideLabel' | 'placeholder' | 'helperText'> {
  roles: RoleOption[];
  value: string[];
  onChange: (roleIds: string[]) => void;
}

/** Selects several roles in one field. */
export const RoleSelect = ({ roles, onChange, ...props }: RoleSelectProps) => (
  <SearchableSelect
    {...props}
    selectionMode="multiple"
    onSelectionChange={onChange as (ids: unknown[]) => void}
    options={roles.map((role) => ({
      id: role.id,
      value: role.id,
      label: role.name,
      leading: (
        <RoleCircle color={getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING} colors={getRoleColorStrings(role)} />
      ),
    }))}
  />
);
