import { EntitlementType } from 'discord-api-types/v10';
import { LibraryFlags } from '@core/constants';
import { hasNitroFeature } from '@core/lib';
import type { Entitlement, LibraryEntry, User } from '@core/types';

const isValid = (entitlement: Entitlement, { branch_id: branchId }: LibraryEntry, user: User | null, now: number) => {
  const { type, application_id: applicationId, starts_at: start, ends_at: end } = entitlement;
  const isGift = type === EntitlementType.UserGift && !entitlement.gifter_user_id;

  if (isGift || entitlement.deleted) {
    return false;
  }

  if (type === EntitlementType.PremiumSubscription && !hasNitroFeature(user, 'nitroGames')) {
    return false;
  }

  if ((start && now < Date.parse(start)) || (end && now >= Date.parse(end))) {
    return false;
  }

  return entitlement.branches?.length ? entitlement.branches.includes(branchId) : applicationId === branchId;
};

/** Whether the user can still play it. */
export const ownsLibraryGame = (entry: LibraryEntry, user: User | null, now = Date.now()) => {
  return (entry.entitlements ?? []).some((entitlement) => isValid(entitlement, entry, user, now));
};

/** What the library shows: games that the user can play and didn't hide. */
export const getLibraryGames = (entries: LibraryEntry[], user: User | null, now = Date.now()) => {
  return entries.filter((entry) => (entry.flags & LibraryFlags.Hidden) === 0 && ownsLibraryGame(entry, user, now));
};
