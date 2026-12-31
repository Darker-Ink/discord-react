import type { VoiceState } from '@discord-react/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getDisplayName } from '@/shared/lib/names';
import { sortVoiceStates } from '@/features/channel-list/lib/voiceUsers';

const NOBODY: Record<string, VoiceState> = {};

/** Who is in the voice channels of a server, by channel id. */
export const useVoiceStates = (guildId: string) => {
  const states = useClientStore('voiceStates', ({ voiceStates }) => voiceStates[guildId] ?? NOBODY);
  const userIds = Object.keys(states);

  const users = useClientStore('users', (state) => userIds.map((id) => state.users[id]));
  const members = useClientStore('members', (state) => userIds.map((id) => state.members[guildId]?.[id]));

  return useMemo(() => {
    const nameById = new Map(
      Object.keys(states).map((id, index) => [id, getDisplayName(users[index], members[index])]),
    );

    const sorted = sortVoiceStates(Object.values(states), (id) => nameById.get(id) ?? '');

    return Map.groupBy(sorted, ({ channel_id: channelId }) => channelId);
  }, [states, users, members]);
};
