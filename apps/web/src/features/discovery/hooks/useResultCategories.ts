import { ALL_CATEGORIES, useServerDiscovery } from '@/features/discovery/lib/serverDiscovery';
import { useFoundServers } from '@/features/discovery/lib/serverLists';
import { useCategoryName } from './useDiscoveryCategories';

/** The categories that the results can be narrowed to, with how many are in each. All of them come first. */
export const useResultCategories = () => {
  const { query, language, counts, firstCategoryId } = useServerDiscovery((state) => state);
  const getName = useCategoryName();
  const search = { query: query ?? '', language };
  const totalOfAll = useFoundServers({ ...search, categoryId: ALL_CATEGORIES })?.total ?? 0;
  const totalOfFirst = useFoundServers({ ...search, categoryId: firstCategoryId })?.total ?? 0;

  const all = { categoryId: ALL_CATEGORIES, count: totalOfAll };
  const first = { categoryId: firstCategoryId, count: totalOfFirst };
  const isListed = [all, ...counts].some(({ categoryId }) => categoryId === firstCategoryId);

  return [all, ...counts, ...(isListed ? [] : [first])].map(({ categoryId, count }) => ({
    categoryId,
    count,
    name: getName(categoryId),
  }));
};
