import { getSortedRoles, type Guild, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Combobox, ComboboxInput, ComboboxListbox, getRoleColorString, SelectOption, Text } from 'discord-mana';
import { canPickViewedRole, canPickViewedRoles, changeViewedRoles } from '@/features/server-settings/lib/viewAsRole';
import { useGuild } from '@/shared/hooks/useEntities';
import styles from './ViewedRolesPicker.module.css';

const RoleColor = ({ role }: { role: Role }) => (
  <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden>
    <circle cx={6} cy={6} r={6} fill={getRoleColorString(role) ?? 'currentColor'} />
  </svg>
);

/** Everyone has @everyone, so it can't be taken off. */
const getOptions = (guild: Guild) =>
  getSortedRoles(guild)
    .filter((role) => role.id === guild.id || canPickViewedRole(guild, role))
    .map((role) => ({
      id: role.id,
      value: role.id,
      label: role.name,
      leading: <RoleColor role={role} />,
      disabled: role.id === guild.id,
    }));

interface ViewedRolesPickerProps {
  guildId: string;
  roleIds: string[];
}

export const ViewedRolesPicker = ({ guildId, roleIds }: ViewedRolesPickerProps) => {
  const guild = useGuild(guildId);

  if (!guild) {
    return null;
  }

  if (!canPickViewedRoles(guild)) {
    return <Text variant="body-md/medium">{intl.string(t.VIEW_AS_ROLES_NO_ACCESS)}</Text>;
  }

  return (
    <div className={styles.picker}>
      <Combobox
        selectionMode="multiple"
        options={getOptions(guild)}
        value={[...roleIds, guildId]}
        onSelectionChange={(ids) => changeViewedRoles(guildId, ids)}
      >
        <ComboboxInput hideTags autoFocus placeholder={intl.string(t.SEARCH_ROLES)} />
        <ComboboxListbox renderListItem={(option) => <SelectOption {...option} />} />
      </Combobox>
    </div>
  );
};
