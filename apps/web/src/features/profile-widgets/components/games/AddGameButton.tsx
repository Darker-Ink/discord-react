import type { GamesWidget } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, IconButton, PlusLargeIcon, PlusMediumIcon, Popout, Tooltip } from 'discord-mana';
import { useRef } from 'react';
import { addGame } from '@/features/profile-widgets/lib/editWidgets';
import styles from './AddGameButton.module.css';
import { GameSearch } from './GameSearch';

interface AddGameButtonProps {
  widget: GamesWidget;

  /** An empty cover instead of a small button, for the only game of a widget. */
  isCover?: boolean;

  isDisabled?: boolean;
  onAdded?: () => void;
}

/** Opens a list of games next to it. */
export const AddGameButton = ({ widget, isCover = false, isDisabled = false, onAdded }: AddGameButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const label = intl.string(t.WIDGETS_PLUS_ADD_GAME_TITLE_CASE);

  return (
    <div ref={ref}>
      <Popout
        targetElementRef={ref}
        position={isCover ? 'right' : 'bottom'}
        align={isCover ? 'top' : 'center'}
        renderPopout={({ closePopout }) => (
          <GameSearch
            widget={widget}
            onSelect={(gameId) => {
              addGame(widget.data.type, gameId);
              onAdded?.();
              closePopout();
            }}
          />
        )}
      >
        {(triggerProps) =>
          isCover ? (
            <Clickable {...triggerProps} className={styles.cover} aria-label={label}>
              <PlusLargeIcon color="currentColor" />
            </Clickable>
          ) : (
            <Tooltip text={label} ariaHidden>
              <IconButton
                {...triggerProps}
                icon={PlusMediumIcon}
                variant="secondary"
                size="sm"
                aria-label={label}
                disabled={isDisabled}
              />
            </Tooltip>
          )
        }
      </Popout>
    </div>
  );
};
