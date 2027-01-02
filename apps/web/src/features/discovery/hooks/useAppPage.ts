import { client } from '@/shared/lib/client';
import { useDirectory } from './useDirectory';

export const APPS_PER_PAGE = 48;

/** Discord doesn't have more pages than that. */
const MAX_PAGES = 100;

interface AppPage {
  query: string;
  categoryId: number;

  /** From 1. */
  page: number;
}

/** The apps of a category or that were found, some at a time. */
export const useAppPage = ({ query, categoryId, page }: AppPage) => {
  const { value, ...state } = useDirectory(`page:${JSON.stringify([query, categoryId, page])}`, (locale) =>
    client.applications.directory.search({ query, locale, page, pageSize: APPS_PER_PAGE, categoryId }),
  );

  return { ...state, apps: value?.applications, pages: Math.min(value?.pages ?? 0, MAX_PAGES) };
};
