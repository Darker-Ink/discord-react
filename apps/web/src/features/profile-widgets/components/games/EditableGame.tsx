import {
  changeWidgetGame,
  MAX_WIDGET_GAMES,
  ProfileWidgetType,
  type GameWidgetType,
  type WidgetGame,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GameDetailsCard, GameGridCover, type GameEditingSlots } from 'discord-mana';
import { TYPES_WITH_TAGS } from '@/features/profile-widgets/lib/gameWidgets';
import { SortableHandle, SortableItem, type Sortable } from '@/shared/components/Sortable';
import { client } from '@/shared/lib/client';
import styles from './EditableGame.module.css';
import { GameCommentField } from './GameCommentField';
import { GameTagsButton } from './GameTagsButton';
import { RemoveGameButton } from './RemoveGameButton';

interface EditableGameProps {
  type: GameWidgetType;
  game: WidgetGame;
  index: number;
  sortable: Sortable;
  userName: string;
}

/** A game in the user's own widget, which they can move, describe and take out. */
export const EditableGame = ({ type, game, index, sortable, userName }: EditableGameProps) => {
  const { game_id: gameId, tags, comment } = game;
  const isOnly = MAX_WIDGET_GAMES[type] === 1;
  const isCard = TYPES_WITH_TAGS.has(type);

  const change = (changes: Partial<Pick<WidgetGame, 'comment' | 'tags'>>) => {
    client.profileWidgets.edit((widgets) => changeWidgetGame(widgets, type, gameId, changes));
  };

  const slots: GameEditingSlots = {
    removeButton: <RemoveGameButton type={type} gameId={gameId} />,

    renderHandle: isOnly
      ? undefined
      : (className) => (
          <SortableHandle
            sortable={sortable}
            index={index}
            className={className}
            label={intl.string(t.WIDGETS_DRAG_A11Y_LABEL)}
          />
        ),
  };

  const content = isCard ? (
    <GameDetailsCard
      {...slots}
      game={game}
      userName={userName}
      onRemoveTag={(tag) => change({ tags: (tags ?? []).filter((other) => other !== tag) })}
      tagsButton={<GameTagsButton tags={tags ?? []} onChange={(changed) => change({ tags: changed })} />}
      commentField={
        type === ProfileWidgetType.FavoriteGames && (
          <GameCommentField comment={comment ?? ''} onChange={(changed) => change({ comment: changed })} />
        )
      }
    />
  ) : (
    <GameGridCover {...slots} gameId={gameId} />
  );

  return isOnly ? (
    content
  ) : (
    <SortableItem
      sortable={sortable}
      index={index}
      isVertical={isCard}
      className={isCard ? styles.card : styles.cover}
      aria-label={intl.formatToPlainString(t.WIDGETS_DROP_TARGET_GAME_A11Y_LABEL, { positionNumber: index + 1 })}
    >
      {content}
    </SortableItem>
  );
};
