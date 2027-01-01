import type { MemberDateRange, MemberFilters, MemberSearch } from '@core/types';

const DEFAULT_PAGE_SIZE = 12;

const ANY_TIME: MemberDateRange = { option: 'all', after: null, before: null };

export const NO_MEMBER_FILTERS: MemberFilters = {
  query: '',
  roleIds: [],
  joined: ANY_TIME,
  registered: ANY_TIME,
  joinSource: null,
  inviteCode: null,
  hasUnusualMessages: false,
  isTimedOut: false,
  isSuspectedSpammer: false,
  isQuarantined: false,
};

export const createMemberSearch = (): MemberSearch => ({
  filters: NO_MEMBER_FILTERS,
  sort: null,
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  status: 'loading',
  userIds: [],
  total: 0,
  newUserIds: [],
  newSince: Date.now(),
});

/** Filters that were taken back are the same as none. */
export const simplifyMemberFilters = (filters: MemberFilters) => {
  return JSON.stringify(filters) === JSON.stringify(NO_MEMBER_FILTERS) ? NO_MEMBER_FILTERS : filters;
};

/** Whether the page shows everyone in the usual order. */
export const isDefaultMemberSearch = ({ filters, sort }: MemberSearch) => {
  return filters === NO_MEMBER_FILTERS && sort === null;
};
