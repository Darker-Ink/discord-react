import { lazy } from 'react';
import { Redirect, Route, Switch } from 'wouter';
import { CaptchaHost, LoginScreen, RegisterScreen } from '@/features/auth';
import { SettingsScreen } from '@/features/settings';
import { ThemeEditor } from '@/features/themes';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { CHANNEL_ROUTE, getChannelPath, LOGIN_PATH, REGISTER_PATH, SETTINGS_PATH } from '@/shared/lib/routes';
import { MainLayout } from './layout/MainLayout';
import { Providers } from './Providers';
import { ChannelScreen } from './screens/ChannelScreen';
import { LoadingScreen } from './screens/LoadingScreen';

const Screens = () => {
  const isLoggedIn = useClientStore('session', ({ token }) => token !== null);
  const isReady = useClientStore('session', (session) => session.isReady);

  if (!isLoggedIn) {
    return (
      <Switch>
        <Route path={LOGIN_PATH} component={LoginScreen} />
        <Route path={REGISTER_PATH} component={RegisterScreen} />
        <Redirect to={LOGIN_PATH} replace />
      </Switch>
    );
  }

  if (!isReady) {
    return <LoadingScreen />;
  }

  return (
    <Switch>
      <Route path={SETTINGS_PATH} component={SettingsScreen} />

      <Route path={CHANNEL_ROUTE}>
        <MainLayout>
          <ChannelScreen />
        </MainLayout>
      </Route>

      <Redirect to={getChannelPath(null)} replace />
    </Switch>
  );
};

/** Left out of production builds. */
const ModalGallery = import.meta.env.DEV
  ? lazy(() => import('@/features/modal-gallery').then((module) => ({ default: module.ModalGallery })))
  : null;

export const App = () => (
  <Providers>
    <Switch>
      {ModalGallery && <Route path="/dev/modals" component={ModalGallery} />}
      <Route component={Screens} />
    </Switch>

    <ThemeEditor />
    <CaptchaHost />
  </Providers>
);
