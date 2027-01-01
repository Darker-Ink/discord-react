import type { Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ArrowLargeRightIcon, Button, Field } from 'discord-mana';
import { viewAsRole } from '@/features/server-settings/lib/viewAsRole';

export const ViewAsRoleField = ({ guild, role }: { guild: Guild; role: Role }) => (
  <Field label={intl.string(t.VIEW_AS_ROLE)} description={intl.string(t.VIEW_AS_ROLE_DESCRIPTION)}>
    <Button
      size="sm"
      variant="secondary"
      text={intl.string(t.VIEW_AS_ROLE)}
      icon={ArrowLargeRightIcon}
      iconPosition="end"
      onClick={() => viewAsRole(guild.id, role)}
    />
  </Field>
);
