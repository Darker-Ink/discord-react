import type { VoiceParticipant } from '@discord-react/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

const NOBODY: Record<string, VoiceParticipant[]> = {};

/** Who is in the voice channels of a server, by channel id. */
export const useVoiceStates = (guildId: string) => {
  const participants = useClientStore('voiceParticipants', ({ participants: byGuild }) => byGuild[guildId] ?? NOBODY);

  return useMemo(() => {
    return new Map(Object.entries(participants).map(([id, people]) => [id, people.map(({ state }) => state)]));
  }, [participants]);
};
