import { getSearchKey, isPrivateChannel, type Channel, type SearchPlace, type SearchResults } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, Button, FiltersHorizontalIcon, Spinner, Text, Tooltip } from 'discord-mana';
import clsx from 'clsx';
import { openSearchFilters } from '@/features/search/lib/openSearchFilters';
import { countFilters, readSearch } from '@/features/search/lib/readSearch';
import { useSearchEntry } from '@/features/search/lib/searchStore';
import { helpArticle } from '@/shared/lib/helpArticle';
import { SearchPlaceButton } from './SearchPlaceButton';
import styles from './SearchHeader.module.css';
import { SortResultsButton } from './SortResultsButton';

/** What Discord's help center says about indexing. */
const INDEXING_ARTICLE = '115000414847';

interface SearchHeaderProps {
  results: SearchResults;

  /** The one that's open. */
  channel: Channel;

  place: SearchPlace;
}

const SmallSpinner = () => (
  <span className={styles.spinnerBox}>
    <Spinner type="spinningCircle" className={styles.spinner} itemClassName={styles.spinnerPath} />
  </span>
);

const ResultCount = ({ results, subtitle }: { results: SearchResults; subtitle?: string }) => {
  const { status, isIndexingHistory, indexedCount, total = 0 } = results;

  if (isIndexingHistory) {
    return (
      <Tooltip asContainer text={intl.formatToPlainString(t.SEARCH_STILL_INDEXING_HINT, { count: indexedCount })}>
        <div className={styles.status}>
          <Text variant="body-md/medium" color="text-muted">
            <Anchor className={styles.help} href={helpArticle(INDEXING_ARTICLE)}>
              {intl.string(t.STILL_INDEXING)}
            </Anchor>
          </Text>

          <SmallSpinner />
        </div>
      </Tooltip>
    );
  }

  if (status === 'loading') {
    return (
      <>
        <Text variant="body-md/medium" color="text-default">
          {intl.string(t.SEARCHING)}
        </Text>

        <SmallSpinner />
      </>
    );
  }

  return (
    <div>
      <Text variant="body-md/medium" color="text-strong">
        {intl.formatToPlainString(t.TOTAL_RESULTS, { count: total })}
      </Text>

      {subtitle && (
        <Text variant="body-xs/medium" color="text-subtle">
          {subtitle}
        </Text>
      )}
    </div>
  );
};

const describePlace = (place: SearchPlace, searched: string) => {
  if (place.type !== 'directMessages') {
    return undefined;
  }

  const filterCount = readSearch(searched, place).filters.channelIds?.length ?? 0;

  return filterCount > 0
    ? intl.formatToPlainString(t.TOTAL_RESULTS_IN_DIRECT_MESSAGES, { filterCount })
    : intl.string(t.TOTAL_RESULTS_IN_ALL_DIRECT_MESSAGES);
};

/** How much was found, and what changes it. */
export const SearchHeader = ({ results, channel, place }: SearchHeaderProps) => {
  const key = getSearchKey(place);
  const { searched = '' } = useSearchEntry(key);
  const filterCount = countFilters(searched, place);
  const subtitle = describePlace(place, searched);

  return (
    <header className={clsx(styles.header, subtitle && styles.withSubtitle)}>
      <div className={styles.count} role="status">
        <ResultCount results={results} subtitle={subtitle} />
      </div>

      <div className={styles.buttons}>
        <Button
          variant="secondary"
          size="sm"
          icon={FiltersHorizontalIcon}
          text={
            filterCount > 0
              ? intl.formatToPlainString(t.SEARCH_RESULTS_FILTERS_BUTTON, { filterCount })
              : intl.string(t.FILTERS)
          }
          onClick={() => void openSearchFilters(channel, place)}
        />

        <SortResultsButton searchKey={key} sort={results.search.sort} />
        {isPrivateChannel(channel) && <SearchPlaceButton channel={channel} place={place} />}
      </div>
    </header>
  );
};
