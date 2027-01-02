import { intl, t, useLocale } from '@discord/i18n';
import { Select } from 'discord-mana';
import { useServerDiscovery } from '@/features/discovery/lib/serverDiscovery';
import { chooseLanguage } from '@/features/discovery/lib/serverLists';
import { getServerLanguages } from '@/features/server-settings/lib/serverLanguages';
import styles from './ServerLanguageSelect.module.css';

/** The language that people speak in the servers. */
export const ServerLanguageSelect = () => {
  const locale = useLocale();
  const chosen = useServerDiscovery((state) => state.language);
  const options = getServerLanguages();
  const ownLanguage = options.find(({ value }) => value === locale)?.value ?? options[0].value;

  return (
    <div className={styles.select}>
      <Select
        fullWidth
        selectionMode="single"
        label={intl.string(t.GLOBAL_DISCOVERY_SERVERS_LANGUAGE_FILTER)}
        hideLabel
        options={options}
        value={chosen ?? ownLanguage}
        onSelectionChange={(value) => value && chooseLanguage(value)}
      />
    </div>
  );
};
