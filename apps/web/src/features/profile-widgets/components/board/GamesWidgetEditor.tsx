import { isGamesWidget, MAX_WIDGET_GAMES, moveWidgetGame, type GamesWidget } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  GameWidgetContent,
  getUserDisplayName,
  InlineNotice,
  UserProfileWidget,
  type APIProfileUser,
  type APIProfileWidget,
  type APIProfileWidgetGame,
} from 'discord-mana';
import { useState } from 'react';
import { AddGameButton } from '@/features/profile-widgets/components/games/AddGameButton';
import { EditableGame } from '@/features/profile-widgets/components/games/EditableGame';
import { SuggestedGames } from '@/features/profile-widgets/components/games/SuggestedGames';
import { useOwnWidgets } from '@/features/profile-widgets/hooks/useOwnWidgets';
import { GAME_WIDGETS } from '@/features/profile-widgets/lib/gameWidgets';
import { useSortable } from '@/shared/components/Sortable';
import { client } from '@/shared/lib/client';

interface GamesWidgetEditorProps {
  widget: GamesWidget;
  user: APIProfileUser;
}

const getSubtitle = (max: number) => {
  return max === 1
    ? intl.string(t.WIDGETS_CHOOSE_ONE_GAME)
    : intl.format(t.WIDGETS_ADD_NUMBER_GAMES, { numGames: max });
};

/** A widget of the user with the games they picked. */
export const GamesWidgetEditor = ({ widget, user }: GamesWidgetEditorProps) => {
  const { type, games } = widget.data;
  const { saved } = useOwnWidgets();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const max = MAX_WIDGET_GAMES[type];
  const isFull = games.length >= max;
  const isNew = !saved.some((other) => isGamesWidget(other) && other.data.type === type);
  const userName = getUserDisplayName(user);

  const sortable = useSortable({
    count: games.length,
    onMove: (from, to) => client.profileWidgets.edit((widgets) => moveWidgetGame(widgets, type, from, to)),
  });

  return (
    <UserProfileWidget
      widget={widget as APIProfileWidget}
      user={user}
      isCurrentUser
      headerTitle={intl.string(GAME_WIDGETS[type].title)}
      headerSubtitle={games.length > 0 ? getSubtitle(max) : undefined}
      actions={max > 1 && <AddGameButton widget={widget} isDisabled={isFull} onAdded={() => setIsExpanded(true)} />}
    >
      {games.length > max && (
        <InlineNotice
          type="warning"
          role="alert"
          message={intl.formatToPlainString(t.WIDGETS_MAX_GAMES_EXCEEDED_NOTICE, { maxGames: max })}
        />
      )}

      <GameWidgetContent
        type={type}
        games={games as APIProfileWidgetGame[]}
        userName={userName}
        isExpanded={isExpanded}
        onExpandedChange={setIsExpanded}
        emptyAction={max === 1 && <AddGameButton widget={widget} isCover />}
        renderGame={(_game, index) => (
          <EditableGame type={type} game={games[index]} index={index} sortable={sortable} userName={userName} />
        )}
      />

      {isNew && !isFull && !isDismissed && (
        <SuggestedGames type={type} onAdded={() => setIsExpanded(true)} onDismiss={() => setIsDismissed(true)} />
      )}
    </UserProfileWidget>
  );
};
