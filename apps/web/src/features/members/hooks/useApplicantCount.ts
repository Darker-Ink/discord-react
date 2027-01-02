import type { Guild } from '@discord/core';
import { useEffect } from 'react';
import { canReviewApplications } from '@/features/members/lib/applications';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';

/** How many people wait to get into a server, for those who can let them in. */
export const useApplicantCount = (guild: Guild | undefined) => {
  const guildId = guild?.id ?? '';
  const { can } = useGuildPermissions(guildId);
  const canReview = Boolean(guild && canReviewApplications(guild, can));
  const count = useClientStore('applicants', ({ pendingCounts }) => pendingCounts[guildId]);
  const isKnown = count !== undefined;

  useEffect(() => {
    if (canReview && !isKnown) {
      void client.applicants.load(guildId, 'SUBMITTED').catch(() => undefined);
    }
  }, [canReview, isKnown, guildId]);

  return canReview ? (count ?? 0) : 0;
};
