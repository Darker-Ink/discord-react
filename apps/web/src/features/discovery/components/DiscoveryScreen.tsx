import { intl, t } from '@discord/i18n';
import { Redirect, Route, Switch } from 'wouter';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { DISCOVERY_SERVERS_PATH } from '@/shared/lib/routes';
import styles from './DiscoveryScreen.module.css';
import { ServersPage } from './servers/ServersPage';

const Servers = () => {
  usePageTitle({ location: intl.string(t.GLOBAL_DISCOVERY_SERVERS_TITLE) });

  return <ServersPage />;
};

/** Finding servers that aren't the user's. What's open is in the address. */
export const DiscoveryScreen = () => (
  <section className={styles.screen}>
    <Switch>
      <Route path={DISCOVERY_SERVERS_PATH} component={Servers} />
      <Redirect to={DISCOVERY_SERVERS_PATH} replace />
    </Switch>
  </section>
);
