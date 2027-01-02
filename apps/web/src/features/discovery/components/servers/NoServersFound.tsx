import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import { useCategoryName } from '@/features/discovery/hooks/useDiscoveryCategories';
import { ALL_CATEGORIES } from '@/features/discovery/lib/serverDiscovery';
import { chooseCategory } from '@/features/discovery/lib/serverLists';
import styles from './NoServersFound.module.css';

/** When nothing was found, in the category or at all. */
export const NoServersFound = ({ categoryId }: { categoryId: number }) => {
  const categoryName = useCategoryName()(categoryId);
  const isAll = categoryId === ALL_CATEGORIES;

  return (
    <div className={styles.box}>
      <Heading variant="heading-xl/semibold" className={styles.title}>
        {isAll
          ? intl.string(t.GUILD_DISCOVERY_SEARCH_EMPTY_HEADER)
          : intl.formatToPlainString(t.GUILD_DISCOVERY_SEARCH_EMPTY_CATEGORY_HEADER, { categoryName })}
      </Heading>

      <Text variant="body-md/normal" color="text-default">
        {isAll
          ? intl.string(t.GUILD_DISCOVERY_SEARCH_EMPTY_BODY)
          : intl.format(t.GUILD_DISCOVERY_SEARCH_EMPTY_CATEGORY_BODY, {
              onClick: () => chooseCategory(ALL_CATEGORIES),
            })}
      </Text>
    </div>
  );
};
