import { ActivityType } from '@core/constants';
import type { Activity } from '@core/types';

const PRIORITIES: Record<number, number> = {
  [ActivityType.Custom]: 4,
  [ActivityType.Competing]: 3,
  [ActivityType.Streaming]: 2,
  [ActivityType.Playing]: 1,
};

/** Apps can add more to an activity than its name. */
const isRich = ({ type, details, state, assets, party, secrets }: Activity) => {
  const hasDetails = details ?? state ?? assets?.large_image ?? assets?.small_text ?? party ?? secrets;

  return type !== ActivityType.Custom && hasDetails !== undefined && hasDetails !== null;
};

/** The first one is what's shown where there's place for one. */
const compareActivities = (a: Activity, b: Activity) => {
  return (
    (PRIORITIES[b.type] ?? 0) - (PRIORITIES[a.type] ?? 0) ||
    Number(isRich(b)) - Number(isRich(a)) ||
    (b.created_at ?? 0) - (a.created_at ?? 0)
  );
};

/** Sorts someone's activities and leaves out all but one of their games. */
export const getShownActivities = (activities: Activity[] = []): Activity[] => {
  const sorted = activities.toSorted(compareActivities);
  const shownGame = sorted.find(({ type }) => type === ActivityType.Playing);

  return sorted.filter((activity) => activity.type !== ActivityType.Playing || activity === shownGame);
};
