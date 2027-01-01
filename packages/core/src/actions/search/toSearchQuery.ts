import { getSnowflakeAt } from '@core/lib';
import type { Query } from '@core/rest';
import type { Search, SearchCursor, SearchFilters, SearchSort, SearchTab } from '@core/types';

/** The most that Discord gives at once. */
export const RESULTS_PER_PAGE = 25;

/** Discord doesn't go further than this into the results. */
const MAX_RESULTS = 10_000;

const SORTS: Record<SearchSort, { sort_by: string; sort_order: string }> = {
  newest: { sort_by: 'timestamp', sort_order: 'desc' },
  oldest: { sort_by: 'timestamp', sort_order: 'asc' },
  relevant: { sort_by: 'relevance', sort_order: 'desc' },
};

const TAB_FILTERS: Record<SearchTab, SearchFilters> = {
  messages: {},
  media: { has: ['image', 'video'] },
  links: { has: ['link'] },
  files: { has: ['file'] },
  pins: { isPinned: true },
};

/** How many pages can be opened when a search finds this many messages. */
export const getSearchPageCount = (total: number) => Math.ceil(Math.min(total, MAX_RESULTS) / RESULTS_PER_PAGE);

const toRawFilters = (filters: SearchFilters): Query => ({
  content: filters.content?.trim() || undefined,
  author_id: filters.authorIds,
  author_type: filters.authorTypes,
  mentions: filters.mentionIds,
  has: filters.has,
  pinned: filters.isPinned,
  min_id: filters.from && getSnowflakeAt(filters.from),
  max_id: filters.until && getSnowflakeAt(filters.until),
  link_hostname: filters.linkHosts,
  attachment_extension: filters.fileTypes,
  attachment_filename: filters.fileNames,
});

/** For the search of one server or DM. */
export const toSearchQuery = ({ filters, sort, page }: Search): Query => ({
  ...toRawFilters(filters),
  ...SORTS[sort],
  channel_id: filters.channelIds,
  include_nsfw: filters.includesNsfw,
  offset: page * RESULTS_PER_PAGE,
});

/** For tabs, and for all DMs, which can only be searched this way. */
export const toTabsBody = ({ filters, sort, page, tab = 'messages' }: Search, cursor: SearchCursor | null) => ({
  channel_ids: filters.channelIds,
  include_nsfw: filters.includesNsfw,
  track_exact_total_hits: true,

  tabs: {
    [tab]: {
      ...toRawFilters({ ...TAB_FILTERS[tab], ...filters }),
      ...SORTS[sort],
      ...(cursor ? { cursor } : { offset: page * RESULTS_PER_PAGE }),
      limit: RESULTS_PER_PAGE,
    },
  },
});
