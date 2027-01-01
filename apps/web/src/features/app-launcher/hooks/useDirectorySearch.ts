import { useEffect, useState } from 'react';
import { searchDirectory } from '@/features/app-launcher/lib/directory';
import type { LauncherApp } from '@/features/app-launcher/lib/types';

const MAX_PAGES = 5;

interface Found {
  key: string;
  apps: LauncherApp[];

  /** The last one that's here. */
  page: number;

  pages: number;
}

/** Apps that the user could add. The next ones load near the end of the list. */
export const useDirectorySearch = (query: string, guildId: string | undefined, isNearEnd: boolean) => {
  const key = `${guildId}:${query}`;
  const [found, setFound] = useState<Found | null>(null);
  const current = found?.key === key ? found : null;
  const hasMore = current !== null && current.page < Math.min(current.pages, MAX_PAGES);
  const nextPage = current === null ? 1 : isNearEnd && hasMore ? current.page + 1 : null;

  useEffect(() => {
    let isCurrent = true;

    if (nextPage !== null) {
      void searchDirectory(query, guildId, nextPage).then(({ applications, pages }) => {
        if (isCurrent) {
          setFound((last) => ({
            key,
            apps: last?.key === key ? [...last.apps, ...applications] : applications,
            page: nextPage,
            pages,
          }));
        }
      });
    }

    return () => {
      isCurrent = false;
    };
  }, [key, query, guildId, nextPage]);

  return { apps: current?.apps ?? [], isLoading: nextPage !== null };
};
