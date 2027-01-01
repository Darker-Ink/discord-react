import { getSearchKey, type Channel, type SearchPlace, type SearchResults as Results } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AdvancedScrollerThin, InlineNotice, type AdvancedScrollerHandle } from 'discord-mana';
import { useEffect, useRef } from 'react';
import { useSearchEscape } from '@/features/search/hooks/useSearchEscape';
import { closeSearch } from '@/features/search/lib/searchActions';
import { getLimitText, isOverPageLimit, MAX_PAGES } from '@/features/search/lib/pageLimit';
import { useSearchEntry } from '@/features/search/lib/searchStore';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { NothingFound, SearchFailed, StillIndexing } from './EmptyResults';
import { ResultList } from './ResultList';
import { ResultPages } from './ResultPages';
import { SearchHeader } from './SearchHeader';
import styles from './SearchResults.module.css';

interface SearchResultsProps {
  /** The one that's open. */
  channel: Channel;

  place: SearchPlace;
}

interface ResultsBodyProps extends SearchResultsProps {
  results: Results;
}

const ResultsBody = ({ results, place }: ResultsBodyProps) => {
  const entry = useSearchEntry(getSearchKey(place));

  switch (results.status) {
    case 'failed':
      return <SearchFailed />;

    case 'indexing':
      return <StillIndexing place={place} />;

    case 'loading':
      return null;

    case 'loaded':
      return results.total ? <ResultList results={results} /> : <NothingFound hasBanana={entry.hasBanana} />;
  }
};

const OpenSearchResults = ({ results, channel, place }: ResultsBodyProps) => {
  const key = getSearchKey(place);
  const { showsHidden } = useSearchEntry(key);
  const { status, total = 0, search } = results;
  const { page } = search;

  const scrollerRef = useRef<AdvancedScrollerHandle>(null);
  const shownBefore = useRef(showsHidden);

  const isLimited = isOverPageLimit(total);

  useSearchEscape(() => closeSearch(key));

  useEffect(() => {
    if (shownBefore.current !== showsHidden) {
      shownBefore.current = showsHidden;
      scrollerRef.current?.scrollToBottom();
    }
  }, [showsHidden]);

  return (
    <section className={styles.results} aria-label={intl.string(t.SEARCH_RESULTS_SECTION_LABEL)}>
      <SearchHeader results={results} channel={channel} place={place} />

      <AdvancedScrollerThin ref={scrollerRef} className={styles.scroller}>
        {isLimited && page === MAX_PAGES - 1 && status !== 'loading' && (
          <div className={styles.notice}>
            <InlineNotice type="warning" role="status" message={getLimitText()} />
          </div>
        )}

        <ResultsBody results={results} channel={channel} place={place} />
      </AdvancedScrollerThin>

      <ResultPages results={results} />
    </section>
  );
};

/** What was found, next to the chat. */
export const SearchResults = ({ channel, place }: SearchResultsProps) => {
  const results = useClientStore('search', ({ searches }) => searches[getSearchKey(place)]);

  return results && <OpenSearchResults results={results} channel={channel} place={place} />;
};
