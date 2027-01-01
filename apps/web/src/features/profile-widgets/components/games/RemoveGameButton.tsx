import { removeWidgetGame, type GameWidgetType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { IconButton, Tooltip, TrashIcon } from 'discord-mana';
import { client } from '@/shared/lib/client';

interface RemoveGameButtonProps {
  type: GameWidgetType;
  gameId: string;
}

export const RemoveGameButton = ({ type, gameId }: RemoveGameButtonProps) => {
  const label = intl.string(t.WIDGETS_REMOVE_GAME);

  return (
    <Tooltip text={label} ariaHidden>
      <IconButton
        icon={TrashIcon}
        variant="overlay-secondary"
        size="sm"
        aria-label={label}
        onClick={() => client.profileWidgets.edit((widgets) => removeWidgetGame(widgets, type, gameId))}
      />
    </Tooltip>
  );
};
