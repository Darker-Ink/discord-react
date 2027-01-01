import { useLayoutEffect, useRef, useState } from 'react';
import { useCategoryTracking } from '@/features/settings/hooks/useCategoryTracking';
import { scrollSidebarIntoView } from '@/features/settings/lib/navigation/scrollers';
import type { CategoryNode } from '@/features/settings/lib/nodes/types';
import { CategoryList } from './CategoryList';
import styles from './PageCategories.module.css';

const waitForAnimations = (element: HTMLElement) =>
  Promise.allSettled(element.getAnimations().map(({ finished }) => finished));

interface PageCategoriesProps {
  categories: CategoryNode[];
  isActive: boolean;

  /** The page itself, not one that's nested in it. */
  isPageOpen: boolean;
}

/** The categories of the page that's open, which slide open under it. */
export const PageCategories = ({ categories, isActive, isPageOpen }: PageCategoriesProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isRendered, setRendered] = useState(isActive);
  const wasActiveRef = useRef(isActive);

  useCategoryTracking(categories, isPageOpen);

  if (isActive && !isRendered) {
    setRendered(true);
  }

  useLayoutEffect(() => {
    const container = ref.current;

    if (!container || isActive === wasActiveRef.current) {
      return;
    }

    wasActiveRef.current = isActive;
    container.style.height = isActive ? '0' : `${container.scrollHeight}px`;
    container.getBoundingClientRect();
    container.style.height = isActive ? `${container.scrollHeight}px` : '0';

    void waitForAnimations(container).then(() => {
      if (wasActiveRef.current !== isActive) {
        return;
      }

      if (isActive) {
        container.style.height = 'auto';
        void scrollSidebarIntoView(container, true);
      } else {
        setRendered(false);
      }
    });
  }, [isActive]);

  return (
    <div ref={ref} className={styles.container} style={{ opacity: isActive ? 1 : 0 }}>
      {isRendered && <CategoryList categories={categories} />}
    </div>
  );
};
