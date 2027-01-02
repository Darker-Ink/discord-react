import type { VoiceState } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';

/** The names of the people in a voice channel, as they're called in the server. */
export const useVoiceNames = (guildId: string, states: VoiceState[]) => {
  return useClientStore('members', ({ members }) => {
    const { users } = client.stores.users.getState();

    return states.map(({ user_id: userId }) => getDisplayName(users[userId], members[guildId]?.[userId]));
  });
};
