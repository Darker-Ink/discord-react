import { useEffect } from 'react';
import { CATEGORY_ATTRIBUTE, PAGE_END_ATTRIBUTE } from '@/features/settings/lib/navigation/attributes';
import { getPageNode, isSidebarFollowing } from '@/features/settings/lib/navigation/scrollers';
import { windowStore } from '@/features/settings/lib/navigation/windowStore';
import type { CategoryNode } from '@/features/settings/lib/nodes/types';

/** Marks the category that's on screen in the sidebar while the user scrolls. */
export const useCategoryTracking = (categories: CategoryNode[], isEnabled: boolean) => {
  const keys = categories.map(({ key }) => key).join(' ');

  useEffect(() => {
    const page = isEnabled ? getPageNode() : null;

    if (!page) {
      return;
    }

    const tracked = new Set(keys.split(' '));
    const end = page.querySelector(`[${PAGE_END_ATTRIBUTE}]`);
    const visible = new Set<string>();
    let isAtEnd = false;

    const markers = [...page.querySelectorAll(`[${CATEGORY_ATTRIBUTE}]`)].filter((marker) =>
      tracked.has(marker.getAttribute(CATEGORY_ATTRIBUTE) ?? ''),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          const key = target.getAttribute(CATEGORY_ATTRIBUTE);

          if (target === end) {
            isAtEnd = isIntersecting && page.scrollHeight > page.clientHeight;
          } else if (key && isIntersecting) {
            visible.add(key);
          } else if (key) {
            visible.delete(key);
          }
        }

        const onScreen = [...tracked].filter((key) => visible.has(key));

        // The last categories may be too short to ever reach the top.
        const category = onScreen.at(isAtEnd ? -1 : 0);

        if (isSidebarFollowing() && category && windowStore.getState().category !== category) {
          windowStore.setState({ category });
        }
      },
      { root: page, rootMargin: '0px 100000px', threshold: 1 },
    );

    markers.forEach((marker) => observer.observe(marker));

    if (end) {
      observer.observe(end);
    }

    return () => observer.disconnect();
  }, [keys, isEnabled]);
};
