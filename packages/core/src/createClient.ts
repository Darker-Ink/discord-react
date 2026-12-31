import { createActions } from '@core/actions';
import type { ClientProperties } from '@core/clientProperties';
import { DISCORD_ENDPOINTS, type Endpoints } from '@core/endpoints';
import { createDispatcher, type AppEvents } from '@core/events';
import { createGateway } from '@core/gateway';
import { createPermissionReader } from '@core/permissions';
import { createRest, type CaptchaHandler } from '@core/rest';
import { createStores } from '@core/stores';

export interface ClientOptions {
  getProperties: () => ClientProperties;

  /** Shows a captcha to the user when Discord asks for one. */
  onCaptcha?: CaptchaHandler;

  /** Overrides for a test server. */
  endpoints?: Partial<Endpoints>;
}

export const createClient = ({ getProperties, onCaptcha, endpoints: overrides }: ClientOptions) => {
  const endpoints = { ...DISCORD_ENDPOINTS, ...overrides };
  const dispatcher = createDispatcher<AppEvents>();
  const stores = createStores(dispatcher);

  const onInvalidToken = () => actions.auth.end('invalid-token');

  const rest = createRest({
    endpoints,
    getProperties,
    getToken: () => stores.session.getState().token,
    onCaptcha,
    onInvalidToken,
  });

  const gateway = createGateway({
    endpoints,
    getProperties,
    dispatcher,
    onInvalidToken,
  });

  const actions = createActions({ endpoints, rest, gateway, dispatcher, stores });

  dispatcher.subscribe('READY', ({ newToken: token }) => {
    if (token) {
      dispatcher.dispatch('LOGIN', { token });
    }
  });

  return {
    ...dispatcher,
    ...actions,
    getProperties,
    endpoints,
    stores,
    permissions: createPermissionReader(stores),
    rest,
    gateway,
  };
};

export type Client = ReturnType<typeof createClient>;
