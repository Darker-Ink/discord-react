import { ProfileWidgetType, type GameWidgetType } from '@discord/core';
import { t } from '@discord/i18n';

interface GameWidgetInfo {
  title: typeof t.WIDGETS_FAVORITE_GAME_TITLE_CASE;
  addLabel: typeof t.WIDGETS_ADD_FAVORITE_GAMES_WIDGET_ARIA_LABEL;

  /** Well-known games, for a picture of what it looks like. One of them is shown with its details. */
  sampleGameIds: string[];
}

export const GAME_WIDGETS: Record<GameWidgetType, GameWidgetInfo> = {
  [ProfileWidgetType.FavoriteGames]: {
    title: t.WIDGETS_FAVORITE_GAME_TITLE_CASE,
    addLabel: t.WIDGETS_ADD_FAVORITE_GAMES_WIDGET_ARIA_LABEL,
    sampleGameIds: ['1402418696126992445'],
  },
  [ProfileWidgetType.PlayedGames]: {
    title: t.WIDGETS_PLAYED_GAMES_TITLE_CASE,
    addLabel: t.WIDGETS_ADD_PLAYED_GAMES_WIDGET_ARIA_LABEL,
    sampleGameIds: ['1384276457596911676', '1402692356343599254', '1344368447928401961', '1137125502985961543'],
  },
  [ProfileWidgetType.CurrentGames]: {
    title: t.WIDGETS_GAMES_IN_ROTATION_TITLE_CASE,
    addLabel: t.WIDGETS_ADD_CURRENT_GAMES_WIDGET_ARIA_LABEL,
    sampleGameIds: ['700136079562375258'],
  },
  [ProfileWidgetType.WantToPlayGames]: {
    title: t.WIDGETS_WANT_TO_PLAY_TITLE_CASE,
    addLabel: t.WIDGETS_ADD_WANT_TO_PLAY_GAMES_WIDGET_ARIA_LABEL,
    sampleGameIds: ['1314395942253756416', '356875762940379136', '1402418594532298837', '1413176957381771337'],
  },
};

/** The games that the user can describe with tags. */
export const TYPES_WITH_TAGS: ReadonlySet<string> = new Set([
  ProfileWidgetType.CurrentGames,
  ProfileWidgetType.FavoriteGames,
]);
