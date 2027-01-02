import { isLurking } from '@discord/core';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';

/** Whether the user only looks around in the server, without having joined it. */
export const useIsPreviewing = (guildId: string | null | undefined) => {
  return isLurking(useGuild(guildId), useMember(guildId, useCurrentUser()?.id));
};
