import { lazy, useEffect } from 'react';
import { Redirect, Route, Switch } from 'wouter';
import {
  AuthorizeLocationScreen,
  CaptchaHost,
  LoginScreen,
  RegisterScreen,
  ResetPasswordScreen,
  VerifyEmailScreen,
} from '@/features/auth';
import { RequiredActionHost } from '@/features/account';
import { FloatingCall, SoundGate } from '@/features/call';
import { DiscoveryScreen } from '@/features/discovery';
import { IncomingCalls } from '@/features/direct-calls';
import { useUrgentMessage } from '@/features/message-modals';
import { MessageRequestsScreen } from '@/features/message-requests';
import { PendingServerScreen } from '@/features/pending-servers';
import { PageMenuHost } from '@/features/page-menus';
import { PopoutWindowHost } from '@/features/popout-windows';
import { LayerHost } from '@/features/settings';
import { StageHost } from '@/features/stages';
import { useClientStore } from '@/shared/hooks/useClientStore';
import {
  AUTHORIZE_LOCATION_PATH,
  CHANNELS_ROUTE,
  DISCOVERY_ROUTE,
  getChannelPath,
  LOGIN_PATH,
  MESSAGE_REQUESTS_PATH,
  PENDING_SERVER_ROUTE,
  REGISTER_PATH,
  RESET_PASSWORD_PATH,
  VERIFY_EMAIL_PATH,
} from '@/shared/lib/routes';
import { useBadge } from './badge/useBadge';
import { MainLayout } from './layout/MainLayout';
import { Providers } from './Providers';
import { ChannelScreen } from './screens/ChannelScreen';
import { LoadingScreen } from './screens/LoadingScreen';
import { TaskbarButtons } from './taskbar/TaskbarButtons';
import { SystemBar } from './window/SystemBar';

const LoggedInScreens = () => {
  const isReady = useClientStore('session', (session) => session.isReady);

  useBadge();
  useUrgentMessage();

  return (
    <>
      {isReady && (
        <Switch>
          <Route path={MESSAGE_REQUESTS_PATH}>
            <MainLayout>
              <MessageRequestsScreen />
            </MainLayout>
          </Route>

          <Route path={DISCOVERY_ROUTE}>
            <MainLayout>
              <DiscoveryScreen />
            </MainLayout>
          </Route>

          <Route path={PENDING_SERVER_ROUTE}>
            <MainLayout>
              <PendingServerScreen />
            </MainLayout>
          </Route>

          <Route path={CHANNELS_ROUTE}>
            <MainLayout>
              <ChannelScreen />
            </MainLayout>
          </Route>

          <Redirect to={getChannelPath(null)} replace />
        </Switch>
      )}

      {isReady && <RequiredActionHost />}
      {isReady && <FloatingCall />}
      {isReady && <SoundGate />}
      {isReady && <StageHost />}
      {isReady && <IncomingCalls />}
      {isReady && <TaskbarButtons />}
      <LoadingScreen />
    </>
  );
};

const Screens = () => {
  const isLoggedIn = useClientStore('session', ({ token }) => token !== null);

  return isLoggedIn ? (
    <LoggedInScreens />
  ) : (
    <Switch>
      <Route path={LOGIN_PATH} component={LoginScreen} />
      <Route path={REGISTER_PATH} component={RegisterScreen} />
      <Redirect to={LOGIN_PATH} replace />
    </Switch>
  );
};

/** Left out of production builds. */
const ModalGallery = import.meta.env.DEV
  ? lazy(() => import('@/features/modal-gallery').then((module) => ({ default: module.ModalGallery })))
  : null;

export const App = () => {
  // A new version of the desktop app is taken for broken until this.
  useEffect(() => window.desktop?.updates.reportReady(), []);

  return (
    <Providers>
      <LayerHost>
        <Switch>
          {ModalGallery && <Route path="/dev/modals" component={ModalGallery} />}
          <Route path={RESET_PASSWORD_PATH} component={ResetPasswordScreen} />
          <Route path={VERIFY_EMAIL_PATH} component={VerifyEmailScreen} />
          <Route path={AUTHORIZE_LOCATION_PATH} component={AuthorizeLocationScreen} />
          <Route component={Screens} />
        </Switch>
      </LayerHost>

      <CaptchaHost />
      <PopoutWindowHost />
      <PageMenuHost />
      {window.desktop && <SystemBar />}
    </Providers>
  );
};
