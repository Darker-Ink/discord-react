import type { ActionContext } from '@core/actions/context';
import { Routes } from '@core/constants';

/** A device that's logged in. */
export interface AuthSession {
  id_hash: string;
  approx_last_used_time: string;
  client_info: { os?: string | null; platform?: string | null; location?: string | null };
}

export const createAuthSessionActions = ({ rest }: ActionContext) => ({
  getSessions: async () => {
    const { user_sessions: sessions } = await rest.get<{ user_sessions: AuthSession[] }>(Routes.auth.sessions);

    return sessions;
  },

  logOutSessions: async (sessionIds: string[]) => {
    if (sessionIds.length > 0) {
      await rest.post(Routes.auth.logoutSessions, { body: { session_id_hashes: sessionIds } });
    }
  },
});
