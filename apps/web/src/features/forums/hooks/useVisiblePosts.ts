import type { ForumSortOrder } from '@discord/core';
import { useCallback, useMemo } from 'react';
import { client } from '@/shared/lib/client';

/** Posts that are about to come into view are loaded too. */
const MARGIN = '400px 0px';

/** Loads what posts look like once they're in view. Give the function that it returns to each post as its `ref`. */
export const useVisiblePosts = (forumId: string, sortOrder?: ForumSortOrder) => {
  const observer = useMemo(
    () =>
      new IntersectionObserver(
        (entries) => {
          const ids = entries.flatMap(({ isIntersecting, target }) => {
            return isIntersecting && target instanceof HTMLElement ? (target.dataset.postId ?? []) : [];
          });

          client.threads.loadPosts(forumId, ids, sortOrder);
        },
        { rootMargin: MARGIN },
      ),
    [forumId, sortOrder],
  );

  return useCallback(
    (element: HTMLElement | null) => {
      if (!element) {
        return;
      }

      observer.observe(element);

      return () => observer.unobserve(element);
    },
    [observer],
  );
};
