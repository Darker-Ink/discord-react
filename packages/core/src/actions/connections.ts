import { Routes } from '@core/constants';
import type { ConnectedAccount } from '@core/types';
import type { ActionContext } from './context';

export interface ConnectionChanges {
  /** On the profile. */
  visibility?: boolean;

  /** Details on the profile, like how old the account is. */
  metadata_visibility?: boolean;

  friend_sync?: boolean;
  show_activity?: boolean;
}

/** What a platform's page sends back. */
interface ConnectionAnswer {
  code: string;
  state: string;

  /** For Steam. */
  openid_params?: unknown;

  /** For links that go both ways: what Discord gave the platform's app. */
  two_way_link_code?: string;
}

/** Discord finds the user's friends there right away. */
const FRIEND_SYNC_TYPES: ReadonlySet<string> = new Set(['facebook', 'contacts']);

/** The type is the platform, like `github`. */
export const createConnectionActions = ({ rest, dispatcher }: ActionContext) => {
  /** Puts all of them in the `account` store too. */
  const getAll = async () => {
    const connections = await rest.get<ConnectedAccount[]>(Routes.me.connections);

    dispatcher.dispatch('CONNECTIONS_LOADED', { connections });

    return connections;
  };

  const getPage = async (type: string, query: Record<string, string | boolean | undefined>) => {
    const { url } = await rest.get<{ url: string }>(Routes.connections.authorize(type), { query });

    return url;
  };

  /** With what the platform's page sent back. */
  const finish = (type: string, answer: ConnectionAnswer, friendSync = FRIEND_SYNC_TYPES.has(type)) => {
    return rest.post<ConnectedAccount>(Routes.connections.callback(type), {
      body: { ...answer, insecure: false, friend_sync: friendSync },
    });
  };

  // The old ones stay when it fails.
  dispatcher.subscribe('USER_CONNECTIONS_UPDATE', () => void getAll().catch(() => undefined));

  dispatcher.subscribe('USER_CONNECTIONS_CALLBACK', ({ provider, ...answer }) => {
    void finish(provider, answer).catch((error: unknown) => console.warn(`${provider} couldn't be connected`, error));
  });

  return {
    getAll,

    /** Resolves with the page where the user allows it. Some platforms need their `handle` first. */
    authorize: (type: string, handle?: string) => getPage(type, { handle }),

    /** The same for platforms whose app gets access to Discord too. `USER_CONNECTIONS_LINK_CALLBACK` says it's allowed. */
    authorizeBothWays: (type: string) => getPage(type, { two_way_link_type: 'desktop', two_way_link: true }),

    finish,

    /** Fails with the proof that has to be on the domain when it isn't there yet. */
    connectDomain: (domain: string) => rest.post(Routes.connections.domain(domain), { body: {} }),

    update: (type: string, id: string, changes: ConnectionChanges) => {
      return rest.patch<ConnectedAccount>(Routes.me.connection(type, id), { body: changes });
    },

    refresh: (type: string, id: string) => rest.post(Routes.me.refreshConnection(type, id)),
    remove: (type: string, id: string) => rest.delete(Routes.me.connection(type, id)),

    /** One of the servers that a connection gives access to, like that of a streamer the user subscribed to. */
    joinServer: (integrationId: string) => rest.post(Routes.connections.joinServer(integrationId)),

    /** For talking to the platform as the user, like for listening along. */
    getToken: async (type: string, id: string) => {
      const { access_token: token } = await rest.get<{ access_token: string }>(Routes.me.connectionToken(type, id));

      return token;
    },
  };
};
