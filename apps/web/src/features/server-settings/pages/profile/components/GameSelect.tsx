import { isAdultGame, POPULAR_GAME_IDS, type GameMedia } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { SearchableSelect, UnknownGameIcon, useProfileAssets, type ListboxOption } from 'discord-mana';
import { useMemo, useState } from 'react';
import { useGameResults } from '@/features/profile-widgets/hooks/useGameResults';
import { useGames } from '@/features/profile-widgets/hooks/useGames';
import { GamePlatforms } from './GamePlatforms';
import styles from './GameSelect.module.css';

const MAX_GAMES = 20;
const ICON_SIZE = 32;

interface FoundGame {
  id: string;
  name: string;
  icon?: GameMedia | null;
  platforms?: string[];
}

interface GameSelectProps {
  gameIds: string[];
  disabled: boolean;
  onChange: (gameIds: string[]) => void;
}

/** Discord did the searching already. */
const keepAll = (options: ListboxOption[]) => options;

export const GameSelect = ({ gameIds, disabled, onChange }: GameSelectProps) => {
  const [text, setText] = useState('');
  const assets = useProfileAssets();
  const { isSearching, results } = useGameResults(text);

  const startIds = useMemo(() => [...new Set([...POPULAR_GAME_IDS, ...gameIds])], [gameIds]);
  const startGames = useGames(startIds).flatMap((game) => (game ? [game] : []));

  const found: FoundGame[] = isSearching
    ? results.map((game) => ({ ...game, platforms: game.platform_availability }))
    : startGames
        .filter((game) => POPULAR_GAME_IDS.includes(game.id) && !isAdultGame(game))
        .map(({ id, name, media, platform_availability: platforms }) => ({ id, name, icon: media?.icon, platforms }));

  const options = found.map(({ id, name, icon, platforms }) => {
    const iconUrl = icon && assets.gameAssetURL({ gameId: id, media: icon, size: ICON_SIZE, kind: 'icon' });

    return {
      id,
      value: id,
      label: name,

      leading: iconUrl ? (
        <img className={styles.icon} src={iconUrl} alt="" loading="lazy" />
      ) : (
        <UnknownGameIcon className={styles.icon} size="md" />
      ),

      trailing: <GamePlatforms platforms={platforms} />,
    };
  });

  return (
    <div className={styles.select}>
      <SearchableSelect
        selectionMode="multiple"
        hideTags
        options={options}
        value={gameIds}
        placeholder={intl.string(t.GUILD_PROFILE_SETUP_GAMES_SEARCH_PLACEHOLDER)}
        disabled={disabled || gameIds.length === MAX_GAMES}
        customMatchSorter={keepAll}
        onQueryChange={(event) => setText(event.target.value)}
        onSelectionChange={(ids: unknown) => onChange(ids as string[])}
      />
    </div>
  );
};
