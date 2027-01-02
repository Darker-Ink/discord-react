import { intl } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Text } from 'discord-mana';
import { useResultCategories } from '@/features/discovery/hooks/useResultCategories';
import { useServerDiscovery } from '@/features/discovery/lib/serverDiscovery';
import { chooseCategory } from '@/features/discovery/lib/serverLists';
import styles from './CategoryList.module.css';

/** Next to the results. */
export const CategoryList = () => {
  const selectedId = useServerDiscovery((state) => state.categoryId);

  return (
    <div className={styles.list}>
      {useResultCategories().map(({ categoryId, name, count }) => (
        <Clickable
          key={categoryId}
          className={clsx(styles.category, categoryId === selectedId && styles.selected)}
          onClick={() => chooseCategory(categoryId)}
        >
          <Text className={styles.name} variant="body-sm/medium" color="text-strong">
            {name}
          </Text>

          <Text variant="body-sm/normal" color="text-muted">
            {intl.data.formatNumber(count)}
          </Text>
        </Clickable>
      ))}
    </div>
  );
};
