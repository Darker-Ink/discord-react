import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { CountMenuButton } from '@/features/discovery/components/CountMenuButton';
import { useResultCategories } from '@/features/discovery/hooks/useResultCategories';
import { useServerDiscovery } from '@/features/discovery/lib/serverDiscovery';
import { chooseCategory } from '@/features/discovery/lib/serverLists';
import styles from './CategorySelect.module.css';

/** The categories where there's no room for the list. */
export const CategorySelect = () => {
  const selectedId = useServerDiscovery((state) => state.categoryId);

  return (
    <div className={styles.filter}>
      <Text variant="body-sm/medium" color="text-subtle">
        {intl.string(t.GLOBAL_DISCOVERY_SHOW)}
      </Text>

      <CountMenuButton
        items={useResultCategories().map(({ categoryId, ...category }) => ({ ...category, id: `${categoryId}` }))}
        selectedId={`${selectedId}`}
        label={intl.string(t.GLOBAL_DISCOVERY_SERVERS_LANGUAGE_FILTER)}
        onSelect={(id) => chooseCategory(Number(id))}
      />
    </div>
  );
};
