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

/** The type is the platform, like `github`. */
export const createConnectionActions = ({ rest }: ActionContext) => ({
  getAll: () => rest.get<ConnectedAccount[]>(Routes.me.connections),

  /** Resolves with the page where the user allows it. Some platforms need their `handle` first. */
  authorize: async (type: string, handle?: string) => {
    const { url } = await rest.get<{ url: string }>(Routes.connections.authorize(type), { query: { handle } });

    return url;
  },

  /** With what the platform's page sent back. */
  finish: (type: string, answer: { code: string; state: string }, friendSync = false) => {
    return rest.post<ConnectedAccount>(Routes.connections.callback(type), {
      body: { ...answer, insecure: false, friend_sync: friendSync },
    });
  },

  /** Fails with the proof that has to be on the domain when it isn't there yet. */
  connectDomain: (domain: string) => rest.post(Routes.connections.domain(domain), { body: {} }),

  update: (type: string, id: string, changes: ConnectionChanges) => {
    return rest.patch<ConnectedAccount>(Routes.me.connection(type, id), { body: changes });
  },

  refresh: (type: string, id: string) => rest.post(Routes.me.refreshConnection(type, id)),
  remove: (type: string, id: string) => rest.delete(Routes.me.connection(type, id)),

  /** For talking to the platform as the user, like for listening along. */
  getToken: async (type: string, id: string) => {
    const { access_token: token } = await rest.get<{ access_token: string }>(Routes.me.connectionToken(type, id));

    return token;
  },
});
