import { getVerificationGate } from '@discord/core';
import { useEffect, useReducer } from 'react';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';

/** Why the user can't talk in a server yet. Null when they can. */
export const useVerificationGate = (guildId: string | null | undefined) => {
  const guild = useGuild(guildId);
  const user = useCurrentUser();
  const member = useMember(guildId, user?.id);
  const [, checkAgain] = useReducer((count: number) => count + 1, 0);
  const gate = guild && user ? getVerificationGate(guild, member, user) : null;
  const waitsUntil = gate?.waitsUntil ?? null;

  useEffect(() => {
    if (waitsUntil === null) {
      return;
    }

    const timer = setTimeout(checkAgain, waitsUntil - Date.now());

    return () => clearTimeout(timer);
  }, [waitsUntil]);

  return gate;
};
