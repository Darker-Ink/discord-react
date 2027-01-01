import type { Streamer } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuild } from '@/shared/hooks/useEntities';

/** Who shares and where, which is what the quality depends on. */
export const useStreamer = (): Streamer => ({
  user: useCurrentUser(),
  guild: useGuild(useClientStore('ownVoice', ({ guildId }) => guildId)),
});
