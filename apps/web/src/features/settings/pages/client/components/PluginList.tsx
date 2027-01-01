import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { SearchBar } from 'discord-mana';
import { useState } from 'react';
import { usePlugins, type InstalledPlugin } from '@/features/plugins';
import { usePluginDrop } from '@/features/settings/pages/client/hooks/usePluginDrop';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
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

/** Every plugin on this device. Files can be dropped on it. */
export const PluginList = () => {
  const plugins = usePlugins();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const { isDropping, dropProps } = usePluginDrop();

  if (!plugins) {
    return null;
  }

  const shown = plugins
    .filter((plugin) => isFound(plugin, query, filter))
    .toSorted((a, b) => getName(a).localeCompare(getName(b)));

  return (
    <div className={clsx(styles.list, isDropping && styles.dropping)} {...dropProps}>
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
