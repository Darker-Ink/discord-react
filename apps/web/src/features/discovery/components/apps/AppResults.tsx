import { intl, t } from '@discord/i18n';
import { ScrollerThin } from 'discord-mana';
import { useEffect, useRef } from 'react';
import { CategoryCounts } from '@/features/discovery/components/CategoryCounts';
import { CategoryFilter } from '@/features/discovery/components/CategoryFilter';
import { NothingFoundBox } from '@/features/discovery/components/NothingFoundBox';
import { useAppCategories } from '@/features/discovery/hooks/useAppCategories';
import { useAppPage } from '@/features/discovery/hooks/useAppPage';
import { useDirectory } from '@/features/discovery/hooks/useDirectory';
import { useScrollMemory } from '@/features/discovery/hooks/useScrollMemory';
import { FEATURED_ID, openAppSearch } from '@/features/discovery/lib/appPlaces';
import { client } from '@/shared/lib/client';
import { FoundApps } from './FoundApps';
import styles from './AppResults.module.css';

interface AppResultsProps {
  query: string;

  /** `FEATURED_ID` is for all. */
  categoryId: number;

  /** From 1. */
  page: number;
}

const NoApps = ({ query, categoryName }: { query: string; categoryName?: string }) =>
  categoryName ? (
    <NothingFoundBox title={intl.formatToPlainString(t.APP_DIRECTORY_SEARCH_EMPTY_CATEGORY_HEADER, { categoryName })}>
      {intl.format(t.APP_DIRECTORY_SEARCH_EMPTY_CATEGORY_BODY, { onClick: () => openAppSearch({ query }) })}
    </NothingFoundBox>
  ) : (
    <NothingFoundBox title={intl.string(t.APP_DIRECTORY_SEARCH_EMPTY_HEADER)}>
      {intl.string(t.APP_DIRECTORY_SEARCH_EMPTY_BODY)}
    </NothingFoundBox>
  );

/** The apps that were found, which can be narrowed to a category. */
export const AppResults = ({ query, categoryId, page }: AppResultsProps) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const categories = useAppCategories();
  const found = useAppPage({ query, categoryId, page });

  const { value: all } = useDirectory(`counts:${query}`, (locale) =>
    client.applications.directory.search({ query, locale }),
  );

  const counts = all?.countsByCategory ?? {};

  const items = [
    { id: FEATURED_ID, name: intl.string(t.APP_DIRECTORY_ALL_CATEGORY), count: all?.count ?? 0 },
    ...categories.flatMap(({ id, name }) => (counts[id] ? [{ id, name, count: counts[id] }] : [])),
  ];

  const categoryProps = {
    items: items.map((item) => ({ ...item, id: `${item.id}` })),
    selectedId: `${categoryId}`,
    onSelect: (id: string) => openAppSearch({ query, categoryId: Number(id) }),
  };

  useEffect(() => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollTop = 0;
    }
  }, [query, categoryId, page]);

  useScrollMemory(`apps-search-${query}-${categoryId}-${page}`, scrollerRef);

  return (
    <ScrollerThin ref={scrollerRef} className={styles.scroller}>
      <div className={styles.content}>
        <div className={styles.filter}>
          <CategoryFilter {...categoryProps} label={intl.string(t.GLOBAL_DISCOVERY_APPS_CATEGORY_FILTER)} />
        </div>

        <FoundApps
          found={found}
          page={page}
          hasCategories
          empty={<NoApps query={query} categoryName={categories.find(({ id }) => id === categoryId)?.name} />}
          onPageChange={(next) => openAppSearch({ query, categoryId, page: next })}
        />
      </div>

      <div className={styles.categories}>
        <CategoryCounts {...categoryProps} />
      </div>
    </ScrollerThin>
  );
};
