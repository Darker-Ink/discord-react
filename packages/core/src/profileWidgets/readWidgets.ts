import { MAX_WIDGET_GAMES, ProfileWidgetType } from '@core/constants';
import type {
  ApplicationWidgetData,
  ClipsWidgetData,
  GamesWidgetData,
  ProfileWidget,
  WidgetClip,
  WidgetGame,
} from '@core/types';

export type GamesWidget = ProfileWidget & { data: GamesWidgetData };
export type ApplicationWidget = ProfileWidget & { data: ApplicationWidgetData };
export type ClipsWidget = ProfileWidget & { data: ClipsWidgetData };

export const isGamesWidget = (widget: ProfileWidget): widget is GamesWidget => widget.data.type in MAX_WIDGET_GAMES;

export const isApplicationWidget = (widget: ProfileWidget): widget is ApplicationWidget => {
  return widget.data.type === ProfileWidgetType.Application;
};

export const isClipsWidget = (widget: ProfileWidget): widget is ClipsWidget => {
  return widget.data.type === ProfileWidgetType.Clips;
};

const removeRepeated = (games: WidgetGame[]) => {
  return games.filter(({ game_id: id }, index) => games.findIndex((game) => game.game_id === id) === index);
};

const isSaved = ({ id, file_id: fileId }: WidgetClip) => Boolean(id && fileId);

/** The widgets of a profile that this client knows, each game once per widget. */
export const readWidgets = (widgets: ProfileWidget[] | null | undefined): ProfileWidget[] => {
  return (widgets ?? []).flatMap((widget): ProfileWidget[] => {
    if (isGamesWidget(widget)) {
      return [{ ...widget, data: { ...widget.data, games: removeRepeated(widget.data.games) } }];
    }

    if (isClipsWidget(widget)) {
      return [{ ...widget, data: { ...widget.data, clips: widget.data.clips.filter(isSaved) } }];
    }

    return isApplicationWidget(widget) ? [widget] : [];
  });
};

/** There's one of each kind, and one for every app. */
export const getProfileWidgetKey = ({ data }: ProfileWidget) => {
  return data.type === ProfileWidgetType.Application ? `${data.type}-${data.application_id}` : data.type;
};
