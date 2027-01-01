import { intl, t } from '@discord/i18n';
import { Heading, Spinner } from 'discord-mana';
import { useEffect } from 'react';
import { useAuthorizations } from '@/features/settings/pages/connected-apps/lib/authorizations';
import { isConnectableApp } from '@/features/settings/pages/connected-apps/lib/connectableApps';
import { getPlatform } from '@/features/settings/pages/connected-apps/lib/platforms';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { AppConnectionCard } from './AppConnectionCard';
import { ConnectionCard } from './ConnectionCard';
import { NothingConnected } from './NothingConnected';
import styles from './Connections.module.css';

/** The accounts on other services, and what each of them shows. */
export const Connections = () => {
  const userId = useCurrentUser()?.id ?? '';
  const known = useClientStore('applicationIdentities', ({ identities }) => identities[userId]);
  const accounts = useClientStore('account', ({ connections }) => connections.filter(({ type }) => getPlatform(type)));
  const { authorizations, isLoaded } = useAuthorizations();

  const loadedAt = known?.loadedAt;
  const isLoading = !known || (known.isLoading && !known.value);

  const identities = (known?.value ?? []).filter(({ application_id: id, profile }) => {
    return isConnectableApp(id) && profile?.username;
  });

  // Runs again when one of them changed.
  useEffect(() => {
    void client.profileWidgets.loadIdentities(userId);
  }, [userId, loadedAt]);

  if (isLoading || (identities.length > 0 && !isLoaded)) {
    return <Spinner />;
  }

  if (accounts.length === 0 && identities.length === 0) {
    return (
      <NothingConnected
        title={intl.string(t.CONNECTED_ACCOUNTS_NONE_TITLE)}
        description={intl.string(t.CONNECTED_ACCOUNTS_NONE)}
      />
    );
  }

  return (
    <div className={styles.connections}>
      <Heading variant="heading-sm/semibold" color="text-strong">
        {intl.format(t.CONNECTIONS_COUNT, { count: identities.length + accounts.length })}
      </Heading>

      {identities.map((identity) => (
        <AppConnectionCard
          key={`${identity.application_id}:${identity.provider_issued_user_id}`}
          identity={identity}
          authorization={authorizations.find(({ application }) => application.id === identity.application_id)}
        />
      ))}

      {accounts.map((account) => (
        <ConnectionCard key={`${account.type}:${account.id}`} account={account} />
      ))}
    </div>
  );
};
