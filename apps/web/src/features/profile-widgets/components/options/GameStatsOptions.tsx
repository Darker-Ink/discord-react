import type { ApplicationWidget } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HiddenVisually, SearchBar, Text } from 'discord-mana';
import { useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './GameStatsOptions.module.css';
import { WidgetOptionList } from './WidgetOptionList';

/** From this many on they are smaller, and can be searched. */
const MANY = 20;

interface GameStatsOptionsProps {
  widgets: ApplicationWidget[];
  onAdded: () => void;
}

/** Widgets with what the user did in games, by name. */
export const GameStatsOptions = ({ widgets, onAdded }: GameStatsOptionsProps) => {
  const [query, setQuery] = useState('');
  const applications = useClientStore('widgetConfigs', (state) => state.applications);
  const hasMany = widgets.length >= MANY;
  const placeholder = intl.string(t.APPLICATION_WIDGETS_SEARCH_PLACEHOLDER);

  const getName = ({ data }: ApplicationWidget) => applications[data.application_id]?.name ?? '';

  const shown = widgets
    .filter((widget) => getName(widget).toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => getName(a).localeCompare(getName(b)));

  return (
    <div className={styles.container}>
      {hasMany && (
        <>
          <SearchBar
            query={query}
            onChange={setQuery}
            onClear={() => setQuery('')}
            placeholder={placeholder}
            aria-label={placeholder}
          />

          <HiddenVisually aria-live="polite" role="region">
            {intl.format(t.APPLICATION_WIDGETS_SEARCH_RESULTS_COUNT, { count: shown.length })}
          </HiddenVisually>
        </>
      )}

      {shown.length > 0 ? (
        <WidgetOptionList
          widgets={shown}
          label={intl.string(t.APPLICATION_WIDGETS_OPTIONS_A11Y_LABEL)}
          layout={hasMany ? 'pairs' : 'list'}
          onAdded={onAdded}
        />
      ) : (
        <div className={styles.empty}>
          <Text variant="body-md/medium" color="text-subtle">
            {intl.string(t.APPLICATION_WIDGETS_SEARCH_NO_RESULTS)}
          </Text>
        </div>
      )}
    </div>
  );
};
