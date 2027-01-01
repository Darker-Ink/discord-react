import { useCallback, useEffect, useRef } from 'react';
import { client } from '@/shared/lib/client';

/** Posts that are about to come into view are loaded too. */
const MARGIN = '400px 0px';

/** Loads what posts look like once they're in view. Give the function that it returns to each post as its `ref`. */
export const useVisiblePosts = (forumId: string) => {
  const observerRef = useRef<IntersectionObserver | null>(null);

  const getObserver = useCallback(() => {
    observerRef.current ??= new IntersectionObserver(
      (entries) => {
        const ids = entries.flatMap(({ isIntersecting, target }) => {
          return isIntersecting && target instanceof HTMLElement ? (target.dataset.postId ?? []) : [];
        });

        if (ids.length > 0) {
          void client.threads.loadPosts(forumId, ids);
          client.threads.loadUnreadCounts(forumId, ids);
        }
      },
      { rootMargin: MARGIN },
    );

    return observerRef.current;
  }, [forumId]);

  useEffect(() => () => observerRef.current?.disconnect(), []);

  return useCallback(
    (element: HTMLElement | null) => {
      if (!element) {
        return;
      }

      const observer = getObserver();

      observer.observe(element);

      return () => observer.unobserve(element);
    },
    [getObserver],
  );
};
