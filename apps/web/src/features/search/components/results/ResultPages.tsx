import { getSearchKey, getSearchPageCount, type SearchResults } from '@discord/core';
import { Tooltip } from 'discord-mana';
import { getLimitText, isOverPageLimit, MAX_PAGES } from '@/features/search/lib/pageLimit';
import { showPage } from '@/features/search/lib/searchActions';
import { Pagination } from '@/shared/components/Pagination';
import styles from './ResultPages.module.css';

const PAGE_LINKS = 5;

/** Links to the other pages, when there's more than one. */
export const ResultPages = ({ results: { search, total = 0 } }: { results: SearchResults }) => {
  const count = getSearchPageCount(total);

  if (count < 2) {
    return null;
  }

  return (
    <div className={styles.pages}>
      <Pagination
        page={search.page}
        count={count}
        limit={PAGE_LINKS}
        onChange={(next) => showPage(getSearchKey(search.place), next)}
        wrapPage={(target, link) =>
          isOverPageLimit(total) && target === MAX_PAGES - 1 ? (
            <Tooltip asContainer text={getLimitText()}>
              {link}
            </Tooltip>
          ) : (
            link
          )
        }
      />
    </div>
  );
};
