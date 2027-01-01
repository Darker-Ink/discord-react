import { animated } from '@react-spring/web';
import { clsx } from 'clsx';
import { Clickable, ListNavigatorItem, Text } from 'discord-mana';
import type { CSSProperties } from 'react';
import { useCategoryThumb } from '@/features/settings/hooks/useCategoryThumb';
import { useWindowState } from '@/features/settings/hooks/useWindowState';
import { navigate } from '@/features/settings/lib/navigation/navigate';
import type { CategoryNode } from '@/features/settings/lib/nodes/types';
import { getText } from '@discord/i18n';
import styles from './PageCategories.module.css';

interface CategoryItemProps {
  category: CategoryNode;
  isActive: boolean;
}

const CategoryItem = ({ category, isActive }: CategoryItemProps) => {
  const title = category.useTitle();

  return (
    <ListNavigatorItem id={category.key}>
      {(itemProps) => (
        <div role="listitem">
          <Clickable
            {...itemProps}
            role="link"
            aria-current={isActive ? 'location' : undefined}
            className={clsx(styles.item, isActive && styles.active)}
            onClick={() => navigate(category.key)}
          >
            <Text variant="body-md/normal" color="none">
              {category.sidebarTitle ? getText(category.sidebarTitle) : title}
            </Text>

            {category.useBadge?.()}
          </Clickable>
        </div>
      )}
    </ListNavigatorItem>
  );
};

interface CategoryListProps {
  categories: CategoryNode[];
}

/** The categories of a page, with a line whose thumb moves to the one that's on screen. */
export const CategoryList = ({ categories }: CategoryListProps) => {
  const active = useWindowState((state) => state.category);
  const index = categories.findIndex(({ key }) => key === active);
  const { trackRef, anchorRef, style } = useCategoryThumb(index);

  return (
    <div
      role="list"
      className={styles.list}
      style={{ '--category-count': categories.length, '--category-index': Math.max(index, 0) } as CSSProperties}
    >
      <div ref={trackRef} aria-hidden className={styles.track}>
        {active !== undefined && <animated.div className={styles.thumb} style={style} />}
      </div>

      <div ref={anchorRef} aria-hidden className={styles.anchor} />

      {categories.map((category) => (
        <CategoryItem key={category.key} category={category} isActive={category.key === active} />
      ))}
    </div>
  );
};
