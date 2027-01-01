import type { Role } from '@discord/core';
import { Field, type FieldOwnProps } from 'discord-mana';
import { DEFAULT_COLOR, setRoleColors } from '@/features/server-settings/pages/roles/lib/roleStyles';
import { GradientPicker } from './GradientPicker';

interface RoleGradientFieldProps extends FieldOwnProps {
  role: Role;
}

/** The two colors of a gradient. */
export const RoleGradientField = ({ role, disabled, ...fieldProps }: RoleGradientFieldProps) => (
  <Field {...fieldProps} disabled={disabled}>
    <GradientPicker
      start={role.color}
      end={role.colors?.secondary_color ?? DEFAULT_COLOR}
      disabled={disabled}
      onChange={(start, end) => {
        setRoleColors(role, { primary_color: start, secondary_color: end, tertiary_color: null });
      }}
    />
  </Field>
);
