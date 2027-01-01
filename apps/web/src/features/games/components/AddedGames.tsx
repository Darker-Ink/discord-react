import { registeredGames } from '@discord/settings';
import { useStore } from 'zustand';
import { getGameKey } from '@/features/games/lib/registeredGames';
import { runningGames } from '@/features/games/lib/runningGames';
import { GameRow } from './GameRow';
import styles from './AddedGames.module.css';

/** Every game that was open on this computer, the last one first. */
export const AddedGames = () => {
  const games = registeredGames.use('list');
  const current = useStore(runningGames, (state) => state.current);
  const currentKey = current && getGameKey(current);

  return (
    games.length > 0 && (
      <div className={styles.games}>
        {games.map((game) => (
          <GameRow key={getGameKey(game)} game={game} isPlaying={getGameKey(game) === currentKey} />
        ))}
      </div>
    )
  );
};
