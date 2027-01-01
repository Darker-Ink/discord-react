import { intl, t } from '@discord/i18n';
import { SearchBar, Spinner } from 'discord-mana';
import { useEffect } from 'react';
import { searchAuthorizations, useAuthorizations } from '@/features/settings/lib/authorizations';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import { AuthorizedApp } from './AuthorizedApp';
import { NothingConnected } from './NothingConnected';
import styles from './AuthorizedApps.module.css';

/** The apps that can use the account, newest first. */
export const AuthorizedApps = () => {
  const { authorizations, isLoaded, query } = useAuthorizations();

  useEffect(() => () => searchAuthorizations(''), []);

  if (!isLoaded) {
    return <Spinner className={styles.loading} />;
  }

  if (authorizations.length === 0) {
    return (
      <NothingConnected
        title={intl.string(t.NO_AUTHORIZED_APPS)}
        description={intl.string(t.NO_AUTHORIZED_APPS_NOTE)}
      />
    );
  }

  const found = authorizations
    .filter(({ application }) => isFuzzyMatch(query.trim(), application.name))
    .toSorted((a, b) => Number(BigInt(b.id) - BigInt(a.id)));

  return (
    <div className={styles.apps}>
      <div className={styles.search}>
        <SearchBar
          query={query}
          placeholder={intl.string(t.INTEGRATIONS_SEARCH)}
          aria-label={intl.string(t.INTEGRATIONS_SEARCH)}
          onChange={searchAuthorizations}
          onClear={() => searchAuthorizations('')}
        />
      </div>

      {found.length === 0 && <NothingConnected title={intl.string(t.INTEGRATIONS_SEARCH_NO_MATCH)} />}

      {found.map((authorization) => (
        <AuthorizedApp key={authorization.id} authorization={authorization} />
      ))}
    </div>
  );
};
