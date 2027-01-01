import { createTextHook, getLanguageName, intl, t, useLocale } from '@discord/i18n';
import { SearchableSelect } from 'discord-mana';
import { useState } from 'react';
import { LANGUAGES } from '@/features/settings/pages/language-and-time/lib/languages';
import { client } from '@/shared/lib/client';
import styles from './LanguageSelect.module.css';

const useOptions = createTextHook(() =>
  LANGUAGES.map(({ code, name, flag }) => ({
    id: code,
    value: code,
    label: name,

    leading: (
      <div className={styles.flag} aria-hidden>
        <img src={flag} alt="" className={styles.image} />
      </div>
    ),

    trailing: <span className={styles.translatedName}>{getLanguageName(code)}</span>,
  })),
);

export const LanguageSelect = () => {
  const [locale, setLocale] = useState<string>(useLocale());
  const options = useOptions();

  const select = (code: string | null | undefined) => {
    if (!code) {
      return;
    }

    setLocale(code);

    // The whole app gets made again, so the list closes first.
    setTimeout(() => client.settings.set('locale', code));
  };

  return (
    <SearchableSelect
      selectionMode="single"
      label={intl.string(t.LANGUAGE_SELECT)}
      description={intl.string(t.LANGUAGE_SELECT_DESCRIPTION)}
      value={locale}
      options={options}
      onSelectionChange={select}
    />
  );
};
