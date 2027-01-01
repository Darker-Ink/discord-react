import { RelationshipType } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

export type Restriction = 'blocked' | 'ignored';

/** User ids, in the order in which they were added. */
export const useRestrictedPeople = (restriction: Restriction) =>
  useClientStore('relationships', ({ relationships }) =>
    Object.values(relationships)
      .filter(({ type, user_ignored: isIgnored }) => {
        return restriction === 'blocked' ? type === RelationshipType.Blocked : isIgnored === true;
      })
      .map(({ id }) => id),
  );
