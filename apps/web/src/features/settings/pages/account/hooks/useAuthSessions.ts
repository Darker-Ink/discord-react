import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The devices that are logged in. The newest come first. */
export const useAuthSessions = () => {
  const sessions = useClientStore('account', ({ authSessions }) => authSessions.value);
  const currentId = useClientStore('account', ({ authSessionId }) => authSessionId);

  return useMemo(() => {
    const all = sessions ?? [];

    return {
      currentSession: all.find(({ id_hash: id }) => id === currentId),

      otherSessions: all
        .filter(({ id_hash: id }) => id !== currentId)
        .toSorted((a, b) => Date.parse(b.approx_last_used_time) - Date.parse(a.approx_last_used_time)),
    };
  }, [sessions, currentId]);
};
