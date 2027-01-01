import type { APIRole, APITemplateSerializedSourceGuild } from 'discord-api-types/v10';
import { intl, t } from '@discord/i18n';
import { Field, RolePill } from 'discord-mana';
import styles from './TemplateRoles.module.css';

interface TemplateRolesProps {
  roles: NonNullable<APITemplateSerializedSourceGuild['roles']>;
  guildId: string;
}

/** @everyone is always the first one, and doesn't show. */
export const TemplateRoles = ({ roles, guildId }: TemplateRolesProps) => {
  const shown = roles.slice(1).toReversed();

  return (
    shown.length > 0 && (
      <Field label={intl.string(t.GUILD_TEMPLATE_MODAL_ROLES_HEADER2)}>
        <ul className={styles.roles}>
          {shown.map((role) => (
            <li key={role.id}>
              <RolePill role={role as unknown as APIRole} guildId={guildId} />
            </li>
          ))}
        </ul>
      </Field>
    )
  );
};
