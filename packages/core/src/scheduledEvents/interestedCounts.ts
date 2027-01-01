import type { EventRsvp } from '@core/types';

/** How many people are interested in an event. */
export interface InterestedCounts {
  series: number;

  /** How many fewer that are for one event of a series. */
  missing: Record<string, number>;
}

export const getInterestedCount = (counts: InterestedCounts, occurrenceId: string | null) => {
  return counts.series - ((occurrenceId && counts.missing[occurrenceId]) || 0);
};

const getMissing = ({ series, occurrences }: EventRsvp, occurrenceId: string) => {
  return Number(series) - Number(occurrences[occurrenceId] ?? series);
};

/** The counts after someone changed their answer. */
export const moveInterestedCounts = (
  counts: InterestedCounts,
  before: EventRsvp,
  after: EventRsvp,
): InterestedCounts => {
  const missing = { ...counts.missing };

  for (const id of new Set([...Object.keys(before.occurrences), ...Object.keys(after.occurrences)])) {
    missing[id] = (missing[id] ?? 0) + getMissing(after, id) - getMissing(before, id);
  }

  return { series: Math.max(0, counts.series + Number(after.series) - Number(before.series)), missing };
};
