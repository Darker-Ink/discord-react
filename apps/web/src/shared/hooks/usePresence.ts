import { getOwnPresence } from '@discord-react/core';
import type { APIPresence } from 'discord-mana';
import { useMemo } from 'react';
import { useClientStore } from './useClientStore';
import { useCurrentUser } from './useEntities';

/** Someone's status and activities. The user's own come from their settings. */
export const usePresence = (userId: string): APIPresence | undefined => {
  const isCurrentUser = useCurrentUser()?.id === userId;
  const presence = useClientStore('presences', ({ presences }) => presences[userId]);
  const settings = useClientStore('userSettings', (state) => (isCurrentUser ? state.settings : null));

  return useMemo(
    () => (isCurrentUser ? getOwnPresence(settings) : presence) as APIPresence | undefined,
    [isCurrentUser, settings, presence],
  );
};
