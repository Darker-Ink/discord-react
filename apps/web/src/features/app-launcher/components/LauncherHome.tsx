import { intl, t } from '@discord/i18n';
import { ScrollerThin, SearchBar } from 'discord-mana';
import { useLayoutEffect, useRef, useState, type UIEvent } from 'react';
import { useHomeApps } from '@/features/app-launcher/hooks/useHomeApps';
import { HaveQuestions } from './HaveQuestions';
import styles from './LauncherHome.module.css';
import { NothingFound } from './NothingFound';
import { RecentApps } from './RecentApps';
import { SearchResults } from './SearchResults';
import { ServerApps } from './ServerApps';

/** From here on the next apps load. */
const NEAR_END = 340;

/** The search, and without one the apps that the user has here. */
export const LauncherHome = () => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [isNearEnd, setIsNearEnd] = useState(false);
  const { recent, server, isLoading } = useHomeApps();

  useLayoutEffect(() => {
    scrollerRef.current?.scrollTo(0, 0);
  }, [query]);

  const onScroll = ({ currentTarget }: UIEvent<HTMLElement>) => {
    const { scrollHeight, scrollTop, clientHeight } = currentTarget;

    setIsNearEnd(scrollHeight - scrollTop - clientHeight < NEAR_END);
  };

  const renderHome = () => {
    if (!isLoading && recent.length === 0 && server.length === 0) {
      return <NothingFound text={intl.string(t.APP_LAUNCHER_HOME_EMPTY_STATE_SEARCH_SUGGEST_BODY)} />;
    }

    return (
      <>
        {!isLoading && recent.length > 0 && <RecentApps apps={recent} />}
        <ServerApps apps={server} isLoading={isLoading} />
        <HaveQuestions />
      </>
    );
  };

  return (
    <div className={styles.home}>
      <div className={styles.search}>
        <SearchBar
          query={query}
          placeholder={intl.string(t.APP_LAUNCHER_SEARCH_PLACEHOLDER)}
          autoFocus
          onChange={setQuery}
          onClear={() => setQuery('')}
        />
      </div>

      <ScrollerThin ref={scrollerRef} className={styles.content} fade onScroll={onScroll}>
        <div>{query ? <SearchResults query={query} isNearEnd={isNearEnd} /> : renderHome()}</div>
      </ScrollerThin>
    </div>
  );
};
