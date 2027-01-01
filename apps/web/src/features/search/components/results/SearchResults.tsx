import {
  getSearchKey,
  getSearchPageCount,
  type Channel,
  type SearchPlace,
  type SearchResults as Results,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AdvancedScrollerThin, InlineNotice, Tooltip, type AdvancedScrollerHandle } from 'discord-mana';
import { useEffect, useRef } from 'react';
import { useSearchEscape } from '@/features/search/hooks/useSearchEscape';
import { closeSearch, showPage } from '@/features/search/lib/searchActions';
import { useSearchEntry } from '@/features/search/lib/searchStore';
import { Pagination } from '@/shared/components/Pagination';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { NothingFound, SearchFailed, StillIndexing } from './EmptyResults';
import { ResultList } from './ResultList';
import { SearchHeader } from './SearchHeader';
import styles from './SearchResults.module.css';

/** Discord doesn't go further. */
const MAX_PAGES = 400;

const PAGE_LINKS = 5;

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

  const pageCount = getSearchPageCount(total);
  const isLimited = pageCount === MAX_PAGES && total > MAX_PAGES * 25;
  const limitText = intl.formatToPlainString(t.SEARCH_PAGINATION_LIMIT_REACHED, { maxPages: MAX_PAGES });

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
            <InlineNotice type="warning" role="status" message={limitText} />
          </div>
        )}

        <ResultsBody results={results} channel={channel} place={place} />
      </AdvancedScrollerThin>

      {pageCount > 1 && (
        <div className={styles.pages}>
          <Pagination
            page={page}
            count={pageCount}
            limit={PAGE_LINKS}
            onChange={(next) => showPage(key, next)}
            wrapPage={(target, link) =>
              isLimited && target === MAX_PAGES - 1 ? (
                <Tooltip asContainer text={limitText}>
                  {link}
                </Tooltip>
              ) : (
                link
              )
            }
          />
        </div>
      )}
    </section>
  );
};

/** What was found, next to the chat. */
export const SearchResults = ({ channel, place }: SearchResultsProps) => {
  const results = useClientStore('search', ({ searches }) => searches[getSearchKey(place)]);

  return results && <OpenSearchResults results={results} channel={channel} place={place} />;
};
