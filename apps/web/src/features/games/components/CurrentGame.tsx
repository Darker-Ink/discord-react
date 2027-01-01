import { intl, t } from '@discord/i18n';
import { registeredGames } from '@discord/settings';
import { useStore } from 'zustand';
import { getGameKey } from '@/features/games/lib/registeredGames';
import { runningGames } from '@/features/games/lib/runningGames';
import { AddGame } from './AddGame';
import { GameRow } from './GameRow';
import styles from './CurrentGame.module.css';

/** The game that others see now. */
export const CurrentGame = () => {
  const current = useStore(runningGames, (state) => state.current);
  const games = registeredGames.use('list');
  const game = current && games.find((other) => getGameKey(other) === getGameKey(current));

  if (!game) {
    return (
      <div className={styles.empty}>
        <div className={styles.title}>{intl.string(t.SETTINGS_GAMES_NO_GAME_DETECTED)}</div>
        <AddGame />
      </div>
    );
  }

  return (
    <div className={styles.stack}>
      <GameRow key={getGameKey(game)} game={game} isPlaying isCurrent />
      <AddGame />
    </div>
  );
};
