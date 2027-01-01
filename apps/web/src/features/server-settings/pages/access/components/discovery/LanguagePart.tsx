import { intl, t } from '@discord/i18n';
import { Select } from 'discord-mana';
import { getServerLanguages } from '@/features/server-settings/lib/serverLanguages';
import { useDiscoveryValues } from '@/features/server-settings/pages/access/hooks/useDiscoveryValues';

export const LanguagePart = () => {
  const { discovery, change } = useDiscoveryValues();

  return (
    <Select
      selectionMode="single"
      layout="horizontal-responsive"
      label={intl.string(t.FORM_LABEL_SERVER_LANGUAGE)}
      description={intl.string(t.GUILD_SETTINGS_DISCOVERY_LOCALE_HELP)}
      fullWidth
      options={getServerLanguages()}
      value={discovery.language}
      onSelectionChange={(language) => language && change({ language })}
    />
  );
};
