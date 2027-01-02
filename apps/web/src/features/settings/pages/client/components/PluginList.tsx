import { intl, t } from '@discord/i18n';
import { SearchBar } from 'discord-mana';
import { useState } from 'react';
import { usePlugins, type InstalledPlugin } from '@/features/plugins';
import { addPlugins } from '@/features/settings/pages/client/lib/addPlugins';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { UploadArea } from '@/shared/components/UploadArea';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import { NoPlugins } from './NoPlugins';
import { PluginCard } from './PluginCard';
import styles from './PluginList.module.css';

type Filter = 'all' | 'on' | 'off';

const getName = ({ info, file }: InstalledPlugin) => info?.name ?? file;

const isFound = (plugin: InstalledPlugin, query: string, filter: Filter) => {
  const { info, isOn } = plugin;
  const texts = [getName(plugin), info?.description ?? '', ...(info?.authors ?? [])];

  return (filter === 'all' || isOn === (filter === 'on')) && texts.some((text) => isFuzzyMatch(query.trim(), text));
};

/** Every plugin on this device. More can be dropped anywhere while it shows. */
export const PluginList = () => {
  const plugins = usePlugins();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  if (!plugins) {
    return null;
  }

  const shown = plugins
    .filter((plugin) => isFound(plugin, query, filter))
    .toSorted((a, b) => getName(a).localeCompare(getName(b)));

  return (
    <div className={styles.list}>
      <UploadArea
        className={styles.uploadArea}
        title={intl.string(t.CLIENT_PLUGINS_DROP)}
        description={intl.string(t.CLIENT_PLUGINS_DROP_BODY)}
        acceptsFolders
        onDrop={(files, folders) => void addPlugins([...files, ...folders])}
      />

      {plugins.length === 0 ? (
        <NoPlugins title={intl.string(t.CLIENT_PLUGINS_EMPTY)} description={intl.string(t.CLIENT_PLUGINS_EMPTY_BODY)} />
      ) : (
        <>
          <div className={styles.tools}>
            <div className={styles.search}>
              <SearchBar
                query={query}
                placeholder={intl.string(t.CLIENT_PLUGINS_SEARCH)}
                aria-label={intl.string(t.CLIENT_PLUGINS_SEARCH)}
                onChange={setQuery}
                onClear={() => setQuery('')}
              />
            </div>

            <SegmentedControl
              segments={[
                { id: 'all', label: intl.string(t.CLIENT_PLUGINS_ALL) },
                { id: 'on', label: intl.string(t.CLIENT_PLUGINS_ON) },
                { id: 'off', label: intl.string(t.CLIENT_PLUGINS_OFF) },
              ]}
              selectedId={filter}
              onSelect={setFilter}
            />
          </div>

          {shown.map((plugin) => (
            <PluginCard key={plugin.file} plugin={plugin} />
          ))}

          {shown.length === 0 && <NoPlugins title={intl.string(t.USER_SETTINGS_NO_SEARCH_RESULTS_TITLE)} />}
        </>
      )}
    </div>
  );
};
