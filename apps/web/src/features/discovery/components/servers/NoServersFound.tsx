import { intl, t } from '@discord/i18n';
import { NothingFoundBox } from '@/features/discovery/components/NothingFoundBox';
import { useCategoryName } from '@/features/discovery/hooks/useDiscoveryCategories';
import { ALL_CATEGORIES } from '@/features/discovery/lib/serverDiscovery';
import { chooseCategory } from '@/features/discovery/lib/serverLists';

/** When nothing was found, in the category or at all. */
export const NoServersFound = ({ categoryId }: { categoryId: number }) => {
  const categoryName = useCategoryName()(categoryId);

  if (categoryId === ALL_CATEGORIES) {
    return (
      <NothingFoundBox title={intl.string(t.GUILD_DISCOVERY_SEARCH_EMPTY_HEADER)}>
        {intl.string(t.GUILD_DISCOVERY_SEARCH_EMPTY_BODY)}
      </NothingFoundBox>
    );
  }

  return (
    <NothingFoundBox title={intl.formatToPlainString(t.GUILD_DISCOVERY_SEARCH_EMPTY_CATEGORY_HEADER, { categoryName })}>
      {intl.format(t.GUILD_DISCOVERY_SEARCH_EMPTY_CATEGORY_BODY, { onClick: () => chooseCategory(ALL_CATEGORIES) })}
    </NothingFoundBox>
  );
};
