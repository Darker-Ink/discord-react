import type { OwnPresenceState } from '@discord-react/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

export const useOwnPresence = () => useClientStore('ownPresence', (state: OwnPresenceState) => state);
