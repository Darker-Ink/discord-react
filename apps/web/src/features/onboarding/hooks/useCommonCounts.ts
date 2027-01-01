import type { OnboardingOption } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Counts the members who have the role that an answer gives. The most common one counts when there are several. */
export const useCommonCounts = (guildId: string) => {
  const counts = useClientStore('memberCounts', (state) => state.roles[guildId]);

  return ({ role_ids: roleIds }: OnboardingOption) => Math.max(0, ...roleIds.map((id) => counts?.[id] ?? 0));
};
