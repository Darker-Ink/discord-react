import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AvatarSizes, GroupIcon, SearchableSelect, Text, type ListboxOption } from 'discord-mana';
import type { AuditFilter } from '@/features/server-settings/pages/audit-log/hooks/useAuditLog';
import { useModerators } from '@/features/server-settings/pages/audit-log/hooks/useModerators';
import { AUDIT_ACTIONS, AUDIT_FILTERS } from '@/features/server-settings/pages/audit-log/lib/auditActions';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { hasDiscriminator, type Person } from '@/shared/lib/names';
import { AuditIcon } from './AuditIcon';
import styles from './AuditFilters.module.css';

type Option = ListboxOption<string | null>;

interface AuditFiltersProps {
  guild: Guild;
  filter: AuditFilter;
  onChange: (changes: AuditFilter) => void;
}

/** Everyone is `null`: then the field shows only text. */
const getUserOptions = (people: Person[]): Option[] => [
  { id: 'all', value: null, label: intl.string(t.GUILD_SETTINGS_FILTER_ALL_USERS) },
  ...people.map(({ id, username }) => ({ id, value: id, label: username })),
];

const getActionOptions = (): Option[] => [
  { id: 'all', value: null, label: intl.string(t.GUILD_SETTINGS_ACTION_FILTER_ALL) },

  ...AUDIT_FILTERS.map(({ action, label }) => ({
    id: String(action),
    value: String(action),
    label: intl.string(label),
  })),
];

const withActionIcon = (option: Option) => {
  const action = Number(option.value);
  const { kind, target } = AUDIT_ACTIONS[action] ?? {};

  return { ...option, leading: <AuditIcon action={action} kind={kind} target={target} /> };
};

export const AuditFilters = ({ guild, filter: { userId, action }, onChange }: AuditFiltersProps) => {
  const moderators = useModerators(guild);

  const withAvatar = (option: Option) => {
    const user = moderators.find(({ id }) => id === option.value);

    if (!user) {
      return { ...option, leading: <GroupIcon size="custom" color="currentColor" width={30} height={30} /> };
    }

    return {
      ...option,
      leading: <UserAvatar user={user} size={AvatarSizes.SIZE_24} />,

      trailing: hasDiscriminator(user) ? (
        <Text variant="body-xs/normal" className={styles.discriminator}>
          {`#${user.discriminator}`}
        </Text>
      ) : undefined,
    };
  };

  return (
    <div className={styles.filters}>
      <SearchableSelect
        selectionMode="single"
        label={intl.string(t.GUILD_SETTINGS_FILTER_USER)}
        placeholder={intl.string(t.SEARCH_MEMBERS)}
        options={getUserOptions(moderators)}
        formatOption={withAvatar}
        value={userId ?? null}
        onSelectionChange={(id?: string | null) => onChange({ userId: id ?? undefined })}
      />

      <SearchableSelect
        selectionMode="single"
        label={intl.string(t.GUILD_SETTINGS_FILTER_ACTION)}
        placeholder={intl.string(t.SEARCH_ACTIONS)}
        options={getActionOptions()}
        formatOption={withActionIcon}
        value={action === undefined ? null : String(action)}
        onSelectionChange={(id?: string | null) => onChange({ action: id ? Number(id) : undefined })}
      />
    </div>
  );
};
