import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ScrollerThin, Spinner } from 'discord-mana';
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { CategoryCounts } from '@/features/discovery/components/CategoryCounts';
import { CategoryFilter } from '@/features/discovery/components/CategoryFilter';
import { useResultCategories } from '@/features/discovery/hooks/useResultCategories';
import { serverDiscovery, useServerDiscovery } from '@/features/discovery/lib/serverDiscovery';
import { chooseCategory, loadMoreResults, useFoundServers } from '@/features/discovery/lib/serverLists';
import { useWidth } from '@/shared/hooks/useWidth';
import { ServerLanguageSelect } from './ServerLanguageSelect';
import { NoServersFound } from './NoServersFound';
import { ServerCard } from './ServerCard';
import styles from './ServerResults.module.css';

/** From here on there's room for the categories next to the results. */
const WIDE = 1024;

/** How close to the end the next ones are loaded. */
const END_DISTANCE = 240;

const CARD_WIDTH = 264;
const FIRST_CARD_WIDTH = 280;
const SIDEBAR_WIDTH = 450;

const countColumns = (width: number, isWide: boolean) => {
  const room = width - FIRST_CARD_WIDTH - (isWide ? SIDEBAR_WIDTH : 0);

  return 1 + Math.max(Math.ceil(room / CARD_WIDTH), 0);
};

export const ServerResults = ({ query }: { query: string }) => {
  const { categoryId, language } = useServerDiscovery((state) => state);
  const list = useFoundServers({ query, categoryId, language });
  const { ref: widthRef, width } = useWidth();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const guilds = list?.guilds ?? [];
  const isLoading = !list || list.isLoading;
  const isWide = width === 0 || width >= WIDE;
  const columns = countColumns(width, isWide);

  const categoryProps = {
    items: useResultCategories().map(({ categoryId: id, ...category }) => ({ ...category, id: `${id}` })),
    selectedId: `${categoryId}`,
    onSelect: (id: string) => chooseCategory(Number(id)),
  };

  const loadNearEnd = useCallback(() => {
    const scroller = scrollerRef.current;

    if (scroller && scroller.scrollHeight - scroller.scrollTop - scroller.offsetHeight < END_DISTANCE) {
      loadMoreResults();
    }
  }, []);

  // A page can be less than what fits on the screen.
  useEffect(loadNearEnd, [loadNearEnd, guilds.length, isLoading, columns]);

  // Coming back from a server.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current!;

    scroller.scrollTop = serverDiscovery.getState().resultsScrollTop;
  }, []);

  const onScroll = () => {
    serverDiscovery.setState({ resultsScrollTop: scrollerRef.current!.scrollTop });
    loadNearEnd();
  };

  return (
    <div ref={widthRef} className={clsx(styles.results, isWide && styles.wide)}>
      <ScrollerThin ref={scrollerRef} className={styles.scroller} onScroll={onScroll}>
        {!isWide && (
          <div className={styles.filters}>
            <CategoryFilter {...categoryProps} label={intl.string(t.GLOBAL_DISCOVERY_SERVERS_LANGUAGE_FILTER)} />
            <ServerLanguageSelect />
          </div>
        )}

        <div className={styles.content}>
          {guilds.length === 0 && !isLoading && (
            <div className={styles.nothing}>
              <NoServersFound categoryId={categoryId} />
            </div>
          )}

          <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {guilds.map((guild) => (
              <ServerCard key={guild.id} guild={guild} />
            ))}
          </div>

          {isLoading && <Spinner className={styles.spinner} />}
        </div>

        {isWide && (
          <div className={styles.sidebar}>
            <div className={styles.language}>
              <ServerLanguageSelect />
            </div>

            <CategoryCounts {...categoryProps} />
          </div>
        )}
      </ScrollerThin>
    </div>
  );
};
