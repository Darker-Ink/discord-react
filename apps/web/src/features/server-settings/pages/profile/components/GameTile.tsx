import { clsx } from 'clsx';
import { Checkbox, Clickable, Text, UnknownGameIcon, useWidgetGame } from 'discord-mana';
import styles from './GameTile.module.css';

const COVER_SIZE = 256;

interface GameTileProps {
  gameId: string;
  isSelected?: boolean;
  disabled: boolean;
  onClick: () => void;
}

/** The cover of a game. A click adds it to the server, or removes it. */
export const GameTile = ({ gameId, isSelected = false, disabled, onClick }: GameTileProps) => {
  const { gameName, coverImageUrl, isLoading } = useWidgetGame(gameId, COVER_SIZE);

  return (
    <div className={clsx(styles.tile, !isSelected && styles.dimmed, disabled && styles.disabled)}>
      <Clickable
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        className={clsx(styles.cover, isLoading && styles.loading)}
        onClick={disabled ? undefined : onClick}
      >
        {isSelected && (
          <div className={styles.check}>
            <Checkbox checked displayOnly />
          </div>
        )}

        {!isLoading &&
          (coverImageUrl ? (
            <img className={styles.image} alt={gameName} src={coverImageUrl} />
          ) : (
            <div className={styles.unknown}>
              <UnknownGameIcon size="lg" />
            </div>
          ))}
      </Clickable>

      <Text variant="body-xs/medium" color="text-strong" className={styles.name}>
        {gameName}
      </Text>
    </div>
  );
};
