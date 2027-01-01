import { intl, t } from '@discord/i18n';
import { ChevronSmallLeftIcon, ChevronSmallRightIcon, Clickable } from 'discord-mana';
import clsx from 'clsx';
import { Fragment, type ReactNode } from 'react';
import { getPages } from './getPages';
import { PageGap } from './PageGap';
import styles from './Pagination.module.css';

export interface PaginationProps {
  /** Counted from 0. */
  page: number;

  count: number;

  /** How many links there are between "Previous" and "Next". */
  limit?: number;

  onChange: (page: number) => void;

  /** Leaves out the link to the last page, when it isn't next to the open one. */
  hidesLast?: boolean;

  /** Puts something around the link of a page. */
  wrapPage?: (page: number, link: ReactNode) => ReactNode;

  className?: string;
}

/** Links to the pages of a long list. There's nothing to see with only one page. */
export const Pagination = ({
  page,
  count,
  limit = 9,
  onChange,
  hidesLast = false,
  wrapPage = (_, link) => link,
  className,
}: PaginationProps) => {
  if (count < 2) {
    return null;
  }

  const renderPage = (target: number) => (
    <Clickable
      className={clsx(styles.button, styles.page, target === page && styles.open)}
      aria-label={intl.formatToPlainString(t.PAGINATION_PAGE_LABEL, { pageNumber: target + 1 })}
      aria-current={target === page ? 'page' : undefined}
      onClick={target === page ? undefined : () => onChange(target)}
    >
      {target + 1}
    </Clickable>
  );

  return (
    <nav className={clsx(styles.pagination, className)}>
      <button
        type="button"
        rel="prev"
        className={clsx(styles.button, styles.previous)}
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
      >
        <ChevronSmallLeftIcon size="custom" width="1em" height="1em" color="currentColor" />
        {intl.string(t.PAGINATION_PREVIOUS)}
      </button>

      {getPages(page, count, limit, hidesLast).map((target) => (
        <Fragment key={target}>
          {typeof target === 'number' ? (
            wrapPage(target, renderPage(target))
          ) : (
            <PageGap count={count} onChange={onChange} />
          )}
        </Fragment>
      ))}

      <button
        type="button"
        rel="next"
        className={clsx(styles.button, styles.next)}
        disabled={page === count - 1}
        onClick={() => onChange(page + 1)}
      >
        {intl.string(t.PAGINATION_NEXT)}
        <ChevronSmallRightIcon size="custom" width="1em" height="1em" color="currentColor" />
      </button>
    </nav>
  );
};
