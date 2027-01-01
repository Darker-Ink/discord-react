import type { ActionContext } from '@core/actions/context';
import { createLoader } from '@core/actions/createLoader';
import { ME, Routes } from '@core/constants';
import type { AuthSession } from '@core/types';

export const createAuthSessionActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  const loadSessions = createLoader<AuthSession[]>(context, {
    get: () => stores.account.getState().authSessions,
    set: (_key, sessions) => dispatcher.dispatch('AUTH_SESSIONS_CHANGE', { sessions }),

    request: async () => {
      const { user_sessions: sessions } = await rest.get<{ user_sessions: AuthSession[] }>(Routes.auth.sessions);

      return sessions;
    },

    maxAge: 0,
  });

  return {
    /** The devices that are logged in, into `stores.account`. */
    loadSessions: () => loadSessions(ME),

    logOutSessions: async (sessionIds: string[]) => {
      if (sessionIds.length > 0) {
        await rest.post(Routes.auth.logoutSessions, { body: { session_id_hashes: sessionIds } });
        dispatcher.dispatch('AUTH_SESSIONS_LOGGED_OUT', { sessionIds });
      }
    },
  };
};
