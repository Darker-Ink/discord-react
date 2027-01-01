import { MAX_WIDGET_GAMES, ProfileWidgetType } from '@core/constants';
import { isEqual } from '@core/lib';
import type { ProfileWidget, WidgetClip } from '@core/types';
import { isClipsWidget, isGamesWidget } from './readWidgets';

const TYPES_WITH_TAGS: ReadonlySet<string> = new Set([ProfileWidgetType.CurrentGames, ProfileWidgetType.FavoriteGames]);

const toClipBody = ({ id, file_id, local_clip_id, game_id, title, clip_events_timeline }: WidgetClip) => ({
  id,
  file_id,
  local_clip_id,
  game_id,
  title,
  clip_events_timeline,
});

/** Without what only Discord can say, like the addresses of clips. */
export const toWidgetBody = ({ id, data }: ProfileWidget) => ({
  id,
  data: 'clips' in data ? { type: data.type, clips: data.clips.map(toClipBody) } : data,
});

const isEmpty = (widget: ProfileWidget) => {
  return (
    (isGamesWidget(widget) && widget.data.games.length === 0) ||
    (isClipsWidget(widget) && widget.data.clips.length === 0)
  );
};

/** The user can leave a widget empty while they edit, but it isn't saved then. */
export const getSaveableWidgets = (draft: ProfileWidget[]) => draft.filter((widget) => !isEmpty(widget));

export const canSaveWidgets = (draft: ProfileWidget[]) => {
  return draft.every(
    (widget) => !isGamesWidget(widget) || widget.data.games.length <= MAX_WIDGET_GAMES[widget.data.type],
  );
};

/** Only what's shown, so an empty comment is the same as none. */
const toComparable = (widget: ProfileWidget) => {
  const { id, data } = toWidgetBody(widget);

  if (!('games' in data)) {
    return { id, data };
  }

  return {
    id,
    type: data.type,

    games: data.games.map(({ game_id: gameId, comment, tags }) => ({
      gameId,
      comment: data.type === ProfileWidgetType.FavoriteGames ? comment || null : null,
      tags: TYPES_WITH_TAGS.has(data.type) ? (tags ?? []) : [],
    })),
  };
};

/** Whether saving would change something, the order too. */
export const hasWidgetChanges = (saved: ProfileWidget[], draft: ProfileWidget[]) => {
  return !isEqual(saved.map(toComparable), getSaveableWidgets(draft).map(toComparable));
};
