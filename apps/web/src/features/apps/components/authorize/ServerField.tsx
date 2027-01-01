import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { SearchableSelect } from 'discord-mana';
import type { AuthorizeGuild } from '@/features/apps/lib/types';
import styles from './ServerField.module.css';

interface ServerFieldProps {
  guilds: AuthorizeGuild[];
  guildId: string | null;
  error?: string;
  isDisabled: boolean;
  onChange: (guildId: string | null) => void;
}

const canAddApps = ({ permissions }: AuthorizeGuild) => (BigInt(permissions) & Permissions.ManageGuild) !== 0n;

/** Only has the servers where the user may add apps. */
export const ServerField = ({ guilds, guildId, error, isDisabled, onChange }: ServerFieldProps) => {
  const options = guilds
    .filter(canAddApps)
    .toSorted((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
    .map(({ id, name }) => ({ id, value: id, label: name }));

  return (
    <div className={styles.field}>
      <SearchableSelect
        label={intl.string(t.OAUTH2_ADD_TO_GUILD)}
        helperText={intl.format(t.OAUTH2_ADD_TO_GUILD_DESCRIPTION, {})}
        errorMessage={error}
        selectionMode="single"
        placeholder={intl.string(t.OAUTH2_ADD_TO_GUILD_PLACEHOLDER)}
        options={options}
        disabled={isDisabled}
        value={guildId ?? undefined}
        onSelectionChange={(id: string | null | undefined) => onChange(id ?? null)}
      />
    </div>
  );
};
