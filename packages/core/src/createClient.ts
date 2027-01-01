import { createActions, type ClientStorage } from '@core/actions';
import type { ClientProperties } from '@core/clientProperties';
import { DISCORD_ENDPOINTS, type Endpoints } from '@core/endpoints';
import { createDispatcher, type AppEvents } from '@core/events';
import { createGateway } from '@core/gateway';
import { createPermissionReader } from '@core/permissions';
import { createRest, type ChallengeHandlers } from '@core/rest';
import { createStores } from '@core/stores';

export interface ClientOptions extends ChallengeHandlers {
  getProperties: () => ClientProperties;

  /** Overrides for a test server. */
  endpoints?: Partial<Endpoints>;

  /** Keeps what isn't saved yet for the next time the app opens. */
  storage?: ClientStorage;
}

export const createClient = ({ getProperties, onCaptcha, onMfa, storage, endpoints: overrides }: ClientOptions) => {
  const endpoints = { ...DISCORD_ENDPOINTS, ...overrides };
  const dispatcher = createDispatcher<AppEvents>();
  const stores = createStores(dispatcher);
  const permissions = createPermissionReader(stores);

  const onInvalidToken = () => actions.auth.end('invalid-token');

  const rest = createRest({
    endpoints,
    getProperties,
    getToken: () => stores.session.getState().token,
    onCaptcha,
    onMfa,
    onInvalidToken,
  });

  const gateway = createGateway({
    endpoints,
    getProperties,
    dispatcher,
    onInvalidToken,
  });

  const actions = createActions({ endpoints, rest, gateway, dispatcher, stores, permissions, storage });

  dispatcher.subscribe('LOGIN', rest.clearFingerprint);
  dispatcher.subscribe('LOGOUT', rest.forgetMfa);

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
    permissions,
    rest,
    gateway,
  };
};

export type Client = ReturnType<typeof createClient>;
