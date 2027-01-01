import { getSearchPageCount, RESULTS_PER_PAGE } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** Discord doesn't go further. */
export const MAX_PAGES = 400;

/** Whether there are more results than the pages can show. */
export const isOverPageLimit = (total: number) => {
  return getSearchPageCount(total) === MAX_PAGES && total > MAX_PAGES * RESULTS_PER_PAGE;
};

export const getLimitText = () => {
  return intl.formatToPlainString(t.SEARCH_PAGINATION_LIMIT_REACHED, { maxPages: MAX_PAGES });
};
