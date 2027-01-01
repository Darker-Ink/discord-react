import { intl, t } from '@discord/i18n';
import { SearchableSelect, Spinner } from 'discord-mana';
import { useState } from 'react';
import { useStore } from 'zustand';
import { useDiscoveryValues } from '@/features/server-settings/pages/access/hooks/useDiscoveryValues';
import { changeSubcategories, discoveryStore } from '@/features/server-settings/pages/access/lib/discovery';
import styles from './DiscoveryPart.module.css';
import { PartLabel, PartTitle } from './PartTitle';

/** What the server is about. */
export const CategoryPart = () => {
  const { guild, discovery, change } = useDiscoveryValues();
  const categories = useStore(discoveryStore, (state) => state.categories);
  const saved = useStore(discoveryStore, (state) => state.metadata[guild.id]?.category_ids) ?? [];
  const [pending, setPending] = useState<number[]>();

  const toOption = ({ id, name }: (typeof categories)[number]) => ({ id: String(id), value: id, label: name });

  const selectSubcategories = async (ids: number[]) => {
    setPending(ids);

    try {
      await changeSubcategories(guild.id, ids);
    } finally {
      setPending(undefined);
    }
  };

  return (
    <div className={styles.part}>
      <PartTitle
        title={intl.string(t.GUILD_SETTINGS_DISCOVERY_PRIMARY_CATEGORY_TITLE)}
        description={intl.string(t.SERVER_DISCOVERY_SEARCH_SUBHEADING)}
      />

      <div>
        <PartLabel
          text={intl.string(t.SERVER_DISCOVERY_CATEGORY)}
          description={intl.string(t.SERVER_DISCOVERY_CATEGORY_INPUT_SUBLABEL)}
          isRequired
        />

        <div className={styles.control}>
          {categories.length > 0 ? (
            <SearchableSelect
              selectionMode="single"
              label={intl.string(t.SERVER_DISCOVERY_CATEGORY)}
              hideLabel
              placeholder={intl.string(t.SELECT)}
              clearable
              options={categories.filter((category) => category.is_primary).map(toOption)}
              value={discovery.categoryId || null}
              onSelectionChange={(categoryId: number | null | undefined) => change({ categoryId: categoryId ?? 0 })}
            />
          ) : (
            <Spinner />
          )}
        </div>
      </div>

      <div>
        <PartLabel
          text={intl.string(t.GUILD_SETTINGS_DISCOVERY_SUBCATEGORY_TITLE)}
          description={intl.string(t.SERVER_DISCOVERY_SUBCATEGORY_INPUT_SUBLABEL)}
        />

        <div className={styles.control}>
          {categories.length > 0 ? (
            <SearchableSelect
              selectionMode="multiple"
              label={intl.string(t.GUILD_SETTINGS_DISCOVERY_SUBCATEGORY_TITLE)}
              hideLabel
              options={categories.map(toOption)}
              value={pending ?? saved}
              onSelectionChange={(ids: number[]) => void selectSubcategories(ids)}
            />
          ) : (
            <Spinner />
          )}
        </div>
      </div>
    </div>
  );
};
