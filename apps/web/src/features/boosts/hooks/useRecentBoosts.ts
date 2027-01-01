import { isBoostOver, type AppliedBoost } from '@discord/core';
import { useEffect, useMemo, useState } from 'react';
import { getBoostPhase } from '@/features/boosts/lib/boostPhase';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

const NO_BOOSTS: AppliedBoost[] = [];

/** Who started and stopped boosting, the newest first. */
export const useRecentBoosts = (guildId: string) => {
  const total = useGuild(guildId)?.premium_subscription_count;
  const applied = useClientStore('boosts', (state) => state.applied[guildId]?.value);
  const activeCount = applied?.filter((boost) => !isBoostOver(boost)).length;
  const [now] = useState(() => Date.now());

  useEffect(() => {
    void client.boosts.loadApplied(guildId, { force: activeCount !== total });

    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the server's number changes, or it never ends.
  }, [guildId, total]);

  const boosts = useMemo(() => {
    return (applied ?? NO_BOOSTS)
      .map((boost) => ({ boost, phase: getBoostPhase(boost, now) }))
      .toSorted((a, b) => b.phase.since - a.phase.since);
  }, [applied, now]);

  useEffect(() => {
    const userIds = [...new Set(boosts.map(({ boost }) => boost.user_id))];

    client.members.request(guildId, userIds);
  }, [guildId, boosts]);

  return boosts;
};
