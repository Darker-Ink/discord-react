import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AvatarSizes, GroupIcon, SearchableSelect, Text } from 'discord-mana';
import type { AuditFilter } from '@/features/server-settings/pages/audit-log/hooks/useAuditLog';
import { useModerators } from '@/features/server-settings/pages/audit-log/hooks/useModerators';
import { AUDIT_ACTIONS, AUDIT_FILTERS } from '@/features/server-settings/pages/audit-log/lib/auditActions';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { hasDiscriminator, type Person } from '@/shared/lib/names';
import { AuditIcon } from './AuditIcon';
import styles from './AuditFilters.module.css';

/** The value of the option that shows everything. */
const ALL = 'all';

interface AuditFiltersProps {
  guild: Guild;
  filter: AuditFilter;
  onChange: (changes: AuditFilter) => void;
}

const getUserOptions = (people: Person[]) => [
  {
    id: ALL,
    value: ALL,
    label: intl.string(t.GUILD_SETTINGS_FILTER_ALL_USERS),
    leading: <GroupIcon size="custom" color="currentColor" width={30} height={30} />,
  },

  ...people.map((user) => ({
    id: user.id,
    value: user.id,
    label: user.username,
    leading: <UserAvatar user={user} size={AvatarSizes.SIZE_24} />,

    trailing: hasDiscriminator(user) ? (
      <Text variant="body-xs/normal" className={styles.discriminator}>
        {`#${user.discriminator}`}
      </Text>
    ) : undefined,
  })),
];

const getActionOptions = () => [
  {
    id: ALL,
    value: ALL,
    label: intl.string(t.GUILD_SETTINGS_ACTION_FILTER_ALL),
    leading: <AuditIcon />,
  },

  ...AUDIT_FILTERS.map(({ action, label }) => ({
    id: String(action),
    value: String(action),
    label: intl.string(label),
    leading: <AuditIcon action={action} kind={AUDIT_ACTIONS[action]?.kind} target={AUDIT_ACTIONS[action]?.target} />,
  })),
];

export const AuditFilters = ({ guild, filter: { userId, action }, onChange }: AuditFiltersProps) => {
  const moderators = useModerators(guild);

  return (
    <div className={styles.filters}>
      <SearchableSelect
        selectionMode="single"
        label={intl.string(t.GUILD_SETTINGS_FILTER_USER)}
        placeholder={intl.string(t.SEARCH_MEMBERS)}
        options={getUserOptions(moderators)}
        value={userId ?? ALL}
        onSelectionChange={(id?: string | null) => onChange({ userId: id && id !== ALL ? id : undefined })}
      />

      <SearchableSelect
        selectionMode="single"
        label={intl.string(t.GUILD_SETTINGS_FILTER_ACTION)}
        placeholder={intl.string(t.SEARCH_ACTIONS)}
        options={getActionOptions()}
        value={action === undefined ? ALL : String(action)}
        onSelectionChange={(id?: string | null) => onChange({ action: id && id !== ALL ? Number(id) : undefined })}
      />
    </div>
  );
};
