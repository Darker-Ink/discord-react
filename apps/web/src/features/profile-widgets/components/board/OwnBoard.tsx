import {
  getProfileWidgetKey,
  isApplicationWidget,
  isGamesWidget,
  MAX_PROFILE_WIDGETS,
  moveProfileWidget,
  type ProfileWidget,
} from '@discord/core';
import { intl } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  ProfileWidget as WidgetCard,
  UserProfileTabScroller,
  type APIProfileUser,
  type APIProfileWidget,
} from 'discord-mana';
import { useOwnWidgets } from '@/features/profile-widgets/hooks/useOwnWidgets';
import { GAME_WIDGETS } from '@/features/profile-widgets/lib/gameWidgets';
import { useSortable } from '@/shared/components/Sortable';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { BoardHeader } from './BoardHeader';
import { EditableWidget } from './EditableWidget';
import { EmptyBoard } from './EmptyBoard';
import { GamesWidgetEditor } from './GamesWidgetEditor';
import styles from './OwnBoard.module.css';

interface OwnBoardProps {
  user: APIProfileUser;

  /** Their profile couldn't be loaded, so they can't change anything. */
  hasFailed: boolean;

  /** The bar that saves changes floats over the end of it. */
  hasSaveBar: boolean;
}

/** The widgets on the user's own profile, which they change right there. */
export const OwnBoard = ({ user, hasFailed, hasSaveBar }: OwnBoardProps) => {
  const { widgets } = useOwnWidgets();
  const applications = useClientStore('widgetConfigs', (state) => state.applications);

  const sortable = useSortable({
    count: widgets.length,
    onMove: (from, to) => client.profileWidgets.edit((current) => moveProfileWidget(current, from, to)),
  });

  const getTitle = (widget: ProfileWidget) => {
    if (isGamesWidget(widget)) {
      return intl.string(GAME_WIDGETS[widget.data.type].title);
    }

    return isApplicationWidget(widget) ? (applications[widget.data.application_id]?.name ?? '') : '';
  };

  const className = clsx(styles.board, hasSaveBar && styles.hasSaveBar);

  if (widgets.length === 0) {
    return (
      <UserProfileTabScroller className={className}>
        <EmptyBoard hasFailed={hasFailed} />
      </UserProfileTabScroller>
    );
  }

  return (
    <UserProfileTabScroller className={className}>
      <BoardHeader isFull={widgets.length >= MAX_PROFILE_WIDGETS} />

      {widgets.map((widget, index) => (
        <EditableWidget
          key={getProfileWidgetKey(widget)}
          widget={widget}
          title={getTitle(widget)}
          index={index}
          sortable={sortable}
        >
          {isGamesWidget(widget) ? (
            <GamesWidgetEditor widget={widget} user={user} />
          ) : (
            <WidgetCard widget={widget as APIProfileWidget} user={user} userName="" isCurrentUser />
          )}
        </EditableWidget>
      ))}
    </UserProfileTabScroller>
  );
};
