import { intl, t } from '@discord/i18n';
import { AppsIcon, Heading } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useRoute, useSearchParams } from 'wouter';
import { DiscoveryHeader } from '@/features/discovery/components/header/DiscoveryHeader';
import { DiscoverySearchBox } from '@/features/discovery/components/header/DiscoverySearchBox';
import { DiscoveryTabs } from '@/features/discovery/components/header/DiscoveryTabs';
import { useAppCategories } from '@/features/discovery/hooks/useAppCategories';
import { useHeaderFit } from '@/features/discovery/hooks/useHeaderFit';
import { useHeaderFill } from '@/features/discovery/hooks/useHeaderFill';
import {
  FEATURED_ID,
  goBackInApps,
  openAppCategory,
  openAppSearch,
  rememberAppPlace,
} from '@/features/discovery/lib/appPlaces';
import { DISCOVERY_APPS_PATH } from '@/shared/lib/routes';
import { AppCategoryPanel } from './AppCategoryPanel';
import { AppResults } from './AppResults';
import { AppsHome } from './AppsHome';
import styles from '@/features/discovery/components/DiscoveryPage.module.css';

const SEARCH_PATH = `${DISCOVERY_APPS_PATH}/search`;
const CATEGORY_ROUTE = `${DISCOVERY_APPS_PATH}/categories/:categoryId`;

/** The apps that anyone can add: what Discord recommends, by category, and searching all of them. */
export const AppsPage = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const fillHeader = useHeaderFill(headerRef);
  const [location] = useLocation();
  const [params] = useSearchParams();
  const [, route] = useRoute(CATEGORY_ROUTE);
  const categories = useAppCategories();
  const isSearching = location === SEARCH_PATH;
  const query = params.get('q') ?? '';
  const [text, setText] = useState(query);
  const [lastQuery, setLastQuery] = useState(query);
  const fit = useHeaderFit(text);

  if (query !== lastQuery) {
    setLastQuery(query);
    setText(query);
  }

  useEffect(() => rememberAppPlace(`${location}${window.location.search}`), [location, params]);

  const tabs = [
    { id: `${FEATURED_ID}`, label: intl.string(t.GLOBAL_DISCOVERY_APPS_FEATURED_CATEGORY) },
    ...categories.map(({ id, name }) => ({ id: `${id}`, label: name })),
  ];

  const selectedId = tabs.find(({ id }) => id === route?.categoryId)?.id ?? `${FEATURED_ID}`;
  const searchedId = Number(params.get('category_id') ?? FEATURED_ID);

  const categoryName =
    categories.find(({ id }) => id === searchedId)?.name ?? intl.string(t.APP_DIRECTORY_ALL_CATEGORY);

  return (
    <div className={styles.page}>
      <DiscoveryHeader
        ref={headerRef}
        icon={AppsIcon}
        isOverlay={!isSearching}
        onBack={isSearching ? goBackInApps : undefined}
      >
        {isSearching ? (
          <Heading variant="heading-lg/semibold" color="text-strong" className={styles.title}>
            {query
              ? intl.formatToPlainString(t.GLOBAL_DISCOVERY_SERVERS_SEARCH_RESULTS_HEADER, { query })
              : intl.formatToPlainString(t.GLOBAL_DISCOVERY_APPS_SEARCH_RESULTS_CATEGORY_HEADER, { categoryName })}
          </Heading>
        ) : (
          <DiscoveryTabs
            tabs={tabs}
            selectedId={selectedId}
            onSelect={(id) => openAppCategory(Number(id))}
            onRoomChange={fit.onRoomChange}
            isCovered={fit.state === 'floating'}
          />
        )}

        <DiscoverySearchBox
          text={text}
          onChange={setText}
          onSearch={() => openAppSearch({ query: text })}
          onClear={() => setText('')}
          state={fit.state}
          onOpen={fit.open}
          onBlur={fit.onBlur}
        />
      </DiscoveryHeader>

      {isSearching && <AppResults query={query} categoryId={searchedId} page={Number(params.get('page') ?? 1)} />}
      {!isSearching && selectedId === `${FEATURED_ID}` && <AppsHome onScroll={fillHeader} />}

      {!isSearching && selectedId !== `${FEATURED_ID}` && (
        <AppCategoryPanel
          key={selectedId}
          category={categories.find(({ id }) => `${id}` === selectedId)!}
          onScroll={fillHeader}
        />
      )}
    </div>
  );
};
