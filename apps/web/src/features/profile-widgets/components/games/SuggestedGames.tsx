import type { GameWidgetType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, GameCoverArt, Heading, PlusLargeIcon, Tooltip, useWidgetGame, XSmallIcon } from 'discord-mana';
import { useId } from 'react';
import { useSuggestedGames } from '@/features/profile-widgets/hooks/useSuggestedGames';
import { addGame } from '@/features/profile-widgets/lib/editWidgets';
import { GameDataProvider } from './GameDataProvider';
import styles from './SuggestedGames.module.css';

const COUNT = 6;

const SuggestedGame = ({ gameId, onAdd }: { gameId: string; onAdd: () => void }) => {
  const { gameName, coverImageUrl, iconImageUrl, hasGameData } = useWidgetGame(gameId);
  const label = intl.formatToPlainString(t.WIDGETS_ADD_GAME_BUTTON_TOOLTIP, { game: gameName });

  return hasGameData ? (
    <Tooltip text={label} ariaHidden>
      <Clickable className={styles.add} aria-label={label} onClick={onAdd}>
        <GameCoverArt coverUrl={coverImageUrl} iconUrl={iconImageUrl} gameName={gameName} className={styles.cover} />
        <PlusLargeIcon size="md" color="white" className={styles.plus} />
      </Clickable>
    </Tooltip>
  ) : (
    <div className={styles.loading} />
  );
};

interface SuggestedGamesProps {
  type: GameWidgetType;
  onAdded: () => void;
  onDismiss: () => void;
}

/** Games that the user may want in a new widget. */
export const SuggestedGames = ({ type, onAdded, onDismiss }: SuggestedGamesProps) => {
  const headingId = useId();
  const { gameIds } = useSuggestedGames(type, COUNT);

  if (gameIds.length === 0) {
    return null;
  }

  return (
    <aside className={styles.suggestions} aria-labelledby={headingId}>
      <div className={styles.header}>
        <Heading id={headingId} variant="body-xs/medium" color="text-subtle">
          {intl.string(t.WIDGETS_SUGGESTED_FOR_YOU_HEADING)}
        </Heading>

        <Clickable
          className={styles.dismiss}
          aria-label={intl.string(t.WIDGETS_SUGGESTED_FOR_YOU_DISMISS)}
          onClick={onDismiss}
        >
          <XSmallIcon size="sm" color="currentColor" />
        </Clickable>
      </div>

      <GameDataProvider gameIds={gameIds}>
        <ul className={styles.games}>
          {gameIds.map((gameId) => (
            <li key={gameId}>
              <SuggestedGame
                gameId={gameId}
                onAdd={() => {
                  addGame(type, gameId);
                  onAdded();
                }}
              />
            </li>
          ))}
        </ul>
      </GameDataProvider>
    </aside>
  );
};
