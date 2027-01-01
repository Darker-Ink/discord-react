import { intl, t } from '@discord/i18n';
import type { RegisteredGame } from '@discord/settings';
import { clsx } from 'clsx';
import {
  CheckmarkSmallIcon,
  FlowerStarIcon,
  IconButton,
  Menu,
  MenuGroup,
  MenuItem,
  MoreHorizontalIcon,
  Popout,
  SwitchControl,
  Text,
  Tooltip,
} from 'discord-mana';
import { useRef, useState } from 'react';
import { removeGame, renameGame, toggleDetection } from '@/features/games/lib/registeredGames';
import { timeAgo } from '@/shared/lib/timeAgo';
import styles from './GameRow.module.css';

interface GameRowProps {
  game: RegisteredGame;

  /** It's the one that's open now. */
  isPlaying?: boolean;

  /** In the box for the current game, with its color. */
  isCurrent?: boolean;
}

const MAX_NAME_LENGTH = 128;

/** Names from Discord's list stay as they are. */
const GameName = ({ game }: GameRowProps) => {
  const [name, setName] = useState(game.name);

  if (game.id !== null && !game.isAdded) {
    return (
      <div className={styles.verified}>
        <div className={styles.name}>{game.name}</div>

        <Tooltip text={intl.string(t.SETTINGS_GAMES_VERIFIED_ICON)}>
          <div className={styles.badge}>
            <FlowerStarIcon width={18} height={18} color="var(--brand-500)" />
            <CheckmarkSmallIcon className={styles.check} size="custom" width={18} height={18} color="white" />
          </div>
        </Tooltip>
      </div>
    );
  }

  const save = () => {
    if (name !== game.name) {
      renameGame(game, name);
    }
  };

  return (
    <input
      className={clsx(styles.name, styles.input)}
      type="text"
      maxLength={MAX_NAME_LENGTH}
      value={name}
      onChange={(event) => setName(event.target.value)}
      onBlur={save}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
  );
};

const getPlayed = ({ lastPlayed }: RegisteredGame, isPlaying: boolean) => {
  if (isPlaying) {
    return intl.string(t.SETTINGS_GAMES_NOW_PLAYING_STATE);
  }

  return intl.format(t.SETTINGS_GAMES_LAST_PLAYED, { when: lastPlayed === null ? ' ' : timeAgo(lastPlayed) });
};

const getShownPath = ({ exePath }: RegisteredGame) => {
  return window.desktop?.platform === 'win32' ? exePath.toUpperCase() : exePath;
};

const MoreButton = ({ game }: GameRowProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const label = intl.string(t.MORE);

  return (
    <Popout
      targetElementRef={buttonRef}
      position="bottom"
      align="right"
      spacing={4}
      renderPopout={({ closePopout }) => (
        <Menu navId="registered-game-overflow-menu" aria-label={label} onClose={closePopout} onSelect={undefined}>
          <MenuGroup>
            <MenuItem id="remove" label={intl.string(t.REMOVE)} color="danger" action={() => removeGame(game)} />
          </MenuGroup>
        </Menu>
      )}
    >
      {(props, { isShown }) => (
        <div className={clsx(styles.more, isShown && styles.open)}>
          <Tooltip text={label} ariaHidden>
            <IconButton
              {...props}
              buttonRef={buttonRef}
              icon={MoreHorizontalIcon}
              variant="icon-only"
              size="sm"
              aria-label={label}
            />
          </Tooltip>
        </div>
      )}
    </Popout>
  );
};

/** A game with the switch for whether others see it. */
export const GameRow = ({ game, isPlaying = false, isCurrent = false }: GameRowProps) => (
  <div className={clsx(styles.game, isCurrent && styles.current)}>
    <div className={styles.about}>
      <GameName game={game} />

      <Text variant="body-sm/normal" color="text-subtle" className={styles.played}>
        <span className={styles.path}>{getShownPath(game)}</span>
        <span className={styles.time}>{getPlayed(game, isPlaying)}</span>
      </Text>
    </div>

    {!isPlaying && <MoreButton game={game} />}

    <Tooltip text={intl.string(t.SETTINGS_GAMES_TOGGLE_DETECTION)} ariaHidden>
      <div>
        <SwitchControl
          checked={game.isDetected}
          aria-label={intl.string(t.SETTINGS_GAMES_TOGGLE_DETECTION)}
          onChange={() => toggleDetection(game)}
        />
      </div>
    </Tooltip>
  </div>
);
