import type { ReactNode } from 'react';
import type { useAppPage } from '@/features/discovery/hooks/useAppPage';
import { Pagination } from '@/shared/components/Pagination';
import { AppCard } from './AppCard';
import styles from './FoundApps.module.css';
import { AppsLoading } from './AppsLoading';
import { AppsProblem } from './AppsProblem';

interface FoundAppsProps {
  found: ReturnType<typeof useAppPage>;

  /** From 1. */
  page: number;

  onPageChange: (page: number) => void;

  /** They can be of all kinds. */
  hasCategories?: boolean;

  /** When there are none. */
  empty?: ReactNode;
}

/** Apps with links to the other pages of them. */
export const FoundApps = ({ found, page, onPageChange, hasCategories = false, empty }: FoundAppsProps) => {
  const { apps, pages, isLoading, hasFailed } = found;

  if (hasFailed && !empty) {
    return <AppsProblem />;
  }

  return (
    <>
      <AppsLoading isLoading={isLoading}>
        {empty && !isLoading && !apps?.length ? (
          empty
        ) : (
          <div className={styles.grid}>
            {apps?.map((app) => (
              <AppCard key={app.id} app={app} hasCategory={hasCategories} />
            ))}
          </div>
        )}
      </AppsLoading>

      <Pagination
        className={styles.pagination}
        page={page - 1}
        count={pages}
        hidesLast
        onChange={(next) => onPageChange(next + 1)}
      />
    </>
  );
};
