import type { ForumFilter } from '@core/types';

/** Each way to filter has a list of its own, since only some of the threads are loaded. */
export const getArchivedListKey = (channelId: string, { tagIds, tagMatch, sortOrder }: ForumFilter) => {
  return [channelId, sortOrder, tagIds.length > 1 ? tagMatch : '', ...tagIds.toSorted()].join('|');
};
