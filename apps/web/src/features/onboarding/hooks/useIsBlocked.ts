import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';
import { isBlocked } from '@/features/onboarding/lib/onboardingMember';

/** Whether the user can't see the channels of a server before they answered its questions. */
export const useIsBlocked = (guildId: string | null) => {
  const guild = useGuild(guildId);
  const member = useMember(guildId ?? '', useCurrentUser()?.id);

  return isBlocked(guild, member);
};
