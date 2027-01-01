import { POPULAR_GAME_IDS, toGameQuery, type GamesWidget, type GameMedia } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Combobox,
  ComboboxInput,
  ComboboxListbox,
  Text,
  UnknownGameIcon,
  useFocusLock,
  useProfileAssets,
} from 'discord-mana';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useGames } from '@/features/profile-widgets/hooks/useGames';
import { useSuggestedGames } from '@/features/profile-widgets/hooks/useSuggestedGames';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import styles from './GameSearch.module.css';

/** After the last letter, before it asks Discord. */
const SEARCH_DELAY = 300;

const SUGGESTION_COUNT = 6;
const ICON_SIZE = 20;

interface GameOption {
  id: string;
  value: string;
  label: string;
  disabled: boolean;
  icon?: GameMedia | null;
}

interface GameSearchProps {
  widget: GamesWidget;
  onSelect: (gameId: string) => void;
}

/** Discord did the searching already. */
const keepAll = (options: GameOption[]) => options;

/** Finds a game for a widget. It starts with ones that the user may want. */
export const GameSearch = ({ widget, onSelect }: GameSearchProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');
  const assets = useProfileAssets();
  const query = toGameQuery(text);
  const results = useClientStore('games', ({ searches }) => (query ? searches[query]?.value : undefined));
  const suggested = useSuggestedGames(widget.data.type, SUGGESTION_COUNT);

  const startIds = useMemo(() => [...new Set([...suggested.gameIds, ...POPULAR_GAME_IDS])], [suggested.gameIds]);

  const startGames = useGames(startIds);

  useFocusLock(ref);

  useEffect(() => {
    if (!query) {
      return;
    }

    const timer = setTimeout(() => void client.games.search(query), SEARCH_DELAY);

    return () => clearTimeout(timer);
  }, [query]);

  const found = query
    ? (results ?? [])
    : startGames.flatMap((game) => (game ? [{ ...game, icon: game.media?.icon }] : []));

  const added = new Set(widget.data.games.map(({ game_id: id }) => id));

  const options = found.map(({ id, name, icon }): GameOption => ({
    id,
    value: id,
    label: name,
    icon,
    disabled: added.has(id),
  }));

  const renderOption = ({ id, label, icon }: GameOption) => {
    const iconUrl = icon && assets.gameAssetURL({ gameId: id, media: icon, size: ICON_SIZE, kind: 'icon' });

    return (
      <div className={styles.option}>
        {iconUrl ? (
          <img className={styles.icon} src={iconUrl} alt="" />
        ) : (
          <UnknownGameIcon size="custom" width={ICON_SIZE} height={ICON_SIZE} />
        )}

        <Text variant="body-md/medium" color="currentColor" lineClamp={1}>
          {label}
        </Text>
      </div>
    );
  };

  return (
    <div ref={ref} className={styles.search} role="dialog" aria-label={intl.string(t.WIDGETS_BROWSE_GAMES)}>
      <Combobox
        selectionMode="single"
        value={null}
        options={options}
        customMatchSorter={keepAll}
        onSelectionChange={(gameId) => gameId && onSelect(gameId)}
      >
        <ComboboxInput
          label={intl.string(t.SEARCH)}
          hideLabel
          placeholder={intl.string(t.SEARCH)}
          autoFocus
          onQueryChange={(event) => setText(event.target.value)}
        />

        <ComboboxListbox maxVisibleItems={7} renderListItem={renderOption} />
      </Combobox>
    </div>
  );
};
