import { intl, t } from '@discord/i18n';
import { Redirect, Route, Switch, type RouteComponentProps } from 'wouter';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { DISCOVERY_APPS_PATH, DISCOVERY_SERVERS_PATH } from '@/shared/lib/routes';
import styles from './DiscoveryScreen.module.css';
import { AppProfile } from './app/AppProfile';
import { AppsPage } from './apps/AppsPage';
import { ServersPage } from './servers/ServersPage';

const Servers = () => {
  usePageTitle({ location: intl.string(t.GLOBAL_DISCOVERY_SERVERS_TITLE) });

  return <ServersPage />;
};

/** What's in the place of an app's id for the other pages. */
const OTHER_PAGES = ['search', 'categories'];

const Apps = ({ params }: RouteComponentProps<{ '*'?: string }>) => {
  const [id] = params['*']?.split('/') ?? [];

  usePageTitle({ location: intl.string(t.GLOBAL_DISCOVERY_APPS_TITLE) });

  return id && !OTHER_PAGES.includes(id) ? <AppProfile key={id} applicationId={id} /> : <AppsPage />;
};

/** Finding servers and apps. What's open is in the address. */
export const DiscoveryScreen = () => (
  <section className={styles.screen}>
    <Switch>
      <Route path={DISCOVERY_SERVERS_PATH} component={Servers} />
      <Route path={`${DISCOVERY_APPS_PATH}/*?`} component={Apps} />
      <Redirect to={DISCOVERY_SERVERS_PATH} replace />
    </Switch>
  </section>
);
