import { getPresence } from '@discord-react/core';
import type { APIPresence } from 'discord-mana';
import { useClientStore } from './useClientStore';
import { useCurrentUser } from './useEntities';

/** Someone's status and activities. In a server they can be different from what friends see. */
export const usePresence = (userId: string, guildId?: string | null): APIPresence | undefined => {
  const isCurrentUser = useCurrentUser()?.id === userId;
  const ownPresence = useClientStore('ownPresence', (state) => (isCurrentUser ? state : undefined));
  const presence = useClientStore('presences', (state) => getPresence(state, userId, guildId));

  return (isCurrentUser ? ownPresence : presence) as APIPresence | undefined;
};
