import { applyBadgeDraft, groupOwnBadges } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useBadges } from './useBadges';

/** The user's own badges the way they'd be once the changes are saved. */
export const useOwnBadges = () => {
  const user = useCurrentUser();
  const { badges, value } = useBadges(user?.id);
  const draft = useClientStore('badges', (state) => state.draft);

  return useMemo(() => {
    const { fixed, shown, hidden } = groupOwnBadges(draft ? applyBadgeDraft(badges, draft) : badges);
    const getPlace = (id: number) => draft?.hidden.findIndex((hiddenId) => hiddenId === id) ?? 0;

    return {
      isLoaded: value !== undefined,
      fixed,
      shown,

      // What was hidden last is the last one.
      hidden: hidden.toSorted((a, b) => getPlace(a.badge_id) - getPlace(b.badge_id)),
    };
  }, [badges, value, draft]);
};
