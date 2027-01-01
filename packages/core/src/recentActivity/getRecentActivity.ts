import { ActivityTrait, RecentActivityType } from '@core/constants';
import type { Activity, RecentActivityEntry, RecentActivityTrait } from '@core/types';

const SPOTIFY = 1;
const SPOTIFY_PARTY_PREFIX = 'spotify:';
const CRUNCHYROLL_ID = '981509069309354054';

const SHOWN_TYPES: ReadonlySet<number> = new Set([
  RecentActivityType.PlayedGame,
  RecentActivityType.TopGame,
  RecentActivityType.WatchedMedia,
]);

/** `type` is one of `ActivityTrait`. */
export const getActivityTrait = (
  { traits }: Pick<RecentActivityEntry, 'traits'>,
  type: number,
): RecentActivityTrait | undefined => traits.find((trait) => trait.type === type);

const isLive = (entry: RecentActivityEntry) => {
  const hasExpired = Boolean(entry.expires_at) && Date.parse(entry.expires_at!) < Date.now();

  return getActivityTrait(entry, ActivityTrait.IsLive)?.is_live === true && !hasExpired;
};

/** Whether the profile shows the same thing as what they do now. */
const isSameAs = (entry: RecentActivityEntry, activity: Activity) => {
  switch (entry.content_type) {
    case RecentActivityType.ListenedSession:
      return (
        entry.extra.entries[0]?.media.provider === SPOTIFY &&
        Boolean(activity.party?.id?.startsWith(SPOTIFY_PARTY_PREFIX))
      );

    case RecentActivityType.WatchedMedia:
      return (
        activity.application_id === CRUNCHYROLL_ID &&
        entry.extra.application_id === CRUNCHYROLL_ID &&
        entry.extra.media_title === activity.details
      );

    default:
      return false;
  }
};

const canBeShown = (entry: RecentActivityEntry) => {
  if (entry.content_type === RecentActivityType.ListenedSession) {
    return entry.extra.entries.length > 0;
  }

  // Discord can add more kinds. An app is enough to show one.
  return SHOWN_TYPES.has(entry.content_type) || Boolean(entry.extra?.application_id);
};

/** What someone did before, without what they're still doing. `activities` are from their presence. */
export const getRecentActivity = (entries: RecentActivityEntry[], activities: Activity[] = []) => {
  return entries.filter((entry) => {
    return canBeShown(entry) && !isLive(entry) && !activities.some((activity) => isSameAs(entry, activity));
  });
};
