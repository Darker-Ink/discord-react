import { intl, LOCALES, t } from '@discord/i18n';
import { Select } from 'discord-mana';
import { useDiscoveryValues } from '@/features/server-settings/pages/access/hooks/useDiscoveryValues';

/** There's one English for both. */
const LANGUAGES = Object.entries(LOCALES).filter(([code]) => code !== 'en-GB');

export const LanguagePart = () => {
  const { discovery, change } = useDiscoveryValues();

  return (
    <Select
      selectionMode="single"
      layout="horizontal-responsive"
      label={intl.string(t.FORM_LABEL_SERVER_LANGUAGE)}
      description={intl.string(t.GUILD_SETTINGS_DISCOVERY_LOCALE_HELP)}
      fullWidth
      options={LANGUAGES.map(([code, name]) => ({
        id: code,
        value: code,
        label: code === 'en-US' ? intl.string(t.SERVER_LANGUAGE_ENGLISH) : name,
      }))}
      value={discovery.language}
      onSelectionChange={(language) => language && change({ language })}
    />
  );
};
