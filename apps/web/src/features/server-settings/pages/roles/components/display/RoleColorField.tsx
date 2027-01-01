import type { Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { DEFAULT_COLOR, getRoleStyle, setRoleColor } from '@/features/server-settings/pages/roles/lib/roleStyles';
import { ColorField } from '@/shared/components/ColorField';
import { RoleGradientField } from './RoleGradientField';

interface RoleColorFieldProps {
  guild: Guild;
  role: Role;
  disabled: boolean;
}

export const RoleColorField = ({ guild, role, disabled }: RoleColorFieldProps) => {
  const field = {
    label: intl.string(t.FORM_LABEL_ROLE_COLOR),
    description: intl.string(t.ROLE_COLOR_HELP),
    required: true,
    disabled,
  };

  if (getRoleStyle(guild, role) === 'gradient') {
    return <RoleGradientField {...field} role={role} />;
  }

  return (
    <ColorField
      {...field}
      value={role.color || null}
      defaultColor={DEFAULT_COLOR}
      onChange={(color) => setRoleColor(role, color)}
      pickerPosition="right"
      pickerClassName=""
    />
  );
};
