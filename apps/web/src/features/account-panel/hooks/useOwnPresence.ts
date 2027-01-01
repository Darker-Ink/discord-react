import type { OwnPresenceState } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

export const useOwnPresence = () => useClientStore('ownPresence', (state: OwnPresenceState) => state);
