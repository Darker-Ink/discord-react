import type { Activity, Presence } from '@core/types';

/** Offline people can still have hidden activities. */
export const isVisible = ({ status, hidden_activities: hidden = [] }: Presence) =>
  status !== 'offline' || hidden.length > 0;

const getTime = ({ processed_at_timestamp: time = 0 }: Presence) => time;

const pickNewer = (best: Presence, other: Presence) => {
  const difference = getTime(other) - getTime(best);
  const hasMore = (other.activities?.length ?? 0) > (best.activities?.length ?? 0);

  return difference > 0 || (difference === 0 && hasMore) ? other : best;
};

/** The same app can be there once for each server. */
const removeDuplicates = (activities: Activity[]) => {
  return [
    ...new Map(activities.map((activity) => [`${activity.application_id}:${activity.party?.id}`, activity])).values(),
  ];
};

/**
 * Someone's presence comes once for each server, and once more for friends. They can differ, because people choose where
 * their activity is shown. Undefined when the person is offline.
 */
export const getNewestPresence = (presences: Presence[]): Presence | undefined => {
  if (presences.length === 0) {
    return undefined;
  }

  const newest = presences.reduce(pickNewer);

  return isVisible(newest)
    ? {
        user: newest.user,
        status: newest.status,
        client_status: newest.client_status,
        activities: newest.activities,
        hidden_activities: removeDuplicates(presences.flatMap(({ hidden_activities: hidden = [] }) => hidden)),
      }
    : undefined;
};
