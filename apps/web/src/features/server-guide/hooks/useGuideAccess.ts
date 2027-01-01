import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';
import { hasServerGuide, isNewMember, isResource } from '@/features/server-guide/lib/guideAccess';

/** Who the user is to the server guide, and whether it has something for them. */
export const useGuideAccess = (guildId: string) => {
  const guild = useGuild(guildId);
  const member = useMember(guildId, useCurrentUser()?.id);
  const isNew = isNewMember(member);

  const hasResources = useClientStore('channels', ({ byGuild }) => {
    return Object.values(byGuild[guildId] ?? {}).some(isResource);
  });

  return { member, isNew, canOpen: hasServerGuide(guild) && (isNew || hasResources) };
};
