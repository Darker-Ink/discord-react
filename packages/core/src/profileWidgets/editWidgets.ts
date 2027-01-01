import { GAME_TAGS, MAX_GAME_TAGS, MAX_PROFILE_WIDGETS, MAX_WIDGET_GAMES, type GameWidgetType } from '@core/constants';
import { moveItem } from '@core/lib';
import type { ProfileWidget, WidgetGame } from '@core/types';
import { getProfileWidgetKey, isGamesWidget, type GamesWidget } from './readWidgets';

// Changes for `profileWidgets.edit`. They all give back the same list when the change can't be made.

/** With the ones that aren't offered anymore. Discord refuses a game with two of these. */
const SKILL_LEVELS: readonly string[] = [...GAME_TAGS.skillLevel, 'noob', 'learning_the_ropes', 'getting_good'];

const findWidget = (widgets: ProfileWidget[], type: GameWidgetType) => {
  return widgets.filter(isGamesWidget).find(({ data }) => data.type === type);
};

const replaceGames = (widgets: ProfileWidget[], widget: GamesWidget, games: WidgetGame[]) => {
  return games === widget.data.games
    ? widgets
    : widgets.map((other) => (other === widget ? { ...widget, data: { ...widget.data, games } } : other));
};

const updateGames = (
  widgets: ProfileWidget[],
  type: GameWidgetType,
  update: (games: WidgetGame[]) => WidgetGame[],
): ProfileWidget[] => {
  const widget = findWidget(widgets, type);

  return widget ? replaceGames(widgets, widget, update(widget.data.games)) : widgets;
};

/** New widgets come first. */
export const addProfileWidget = (widgets: ProfileWidget[], widget: ProfileWidget): ProfileWidget[] => {
  const isThere = widgets.some((other) => getProfileWidgetKey(other) === getProfileWidgetKey(widget));

  return isThere || widgets.length >= MAX_PROFILE_WIDGETS ? widgets : [widget, ...widgets];
};

/** `key` is from `getProfileWidgetKey`. */
export const removeProfileWidget = (widgets: ProfileWidget[], key: string): ProfileWidget[] => {
  const left = widgets.filter((widget) => getProfileWidgetKey(widget) !== key);

  return left.length === widgets.length ? widgets : left;
};

export const moveProfileWidget = (widgets: ProfileWidget[], from: number, to: number) => moveItem(widgets, from, to);

/** Puts a game first in its widget, and makes the widget when it isn't there yet. */
export const addWidgetGame = (widgets: ProfileWidget[], type: GameWidgetType, game: WidgetGame): ProfileWidget[] => {
  const widget = findWidget(widgets, type);

  if (!widget) {
    return addProfileWidget(widgets, { data: { type, games: [game] } });
  }

  const { games } = widget.data;
  const isThere = games.some(({ game_id: id }) => id === game.game_id);

  return isThere || games.length >= MAX_WIDGET_GAMES[type] ? widgets : replaceGames(widgets, widget, [game, ...games]);
};

export const removeWidgetGame = (widgets: ProfileWidget[], type: GameWidgetType, gameId: string): ProfileWidget[] => {
  return updateGames(widgets, type, (games) => {
    const left = games.filter(({ game_id: id }) => id !== gameId);

    return left.length === games.length ? games : left;
  });
};

export const moveWidgetGame = (widgets: ProfileWidget[], type: GameWidgetType, from: number, to: number) => {
  return updateGames(widgets, type, (games) => moveItem(games, from, to));
};

/** Changes what the user wrote about a game, or its tags. */
export const changeWidgetGame = (
  widgets: ProfileWidget[],
  type: GameWidgetType,
  gameId: string,
  changes: Partial<Pick<WidgetGame, 'comment' | 'tags'>>,
): ProfileWidget[] => {
  return updateGames(widgets, type, (games) => {
    const index = games.findIndex(({ game_id: id }) => id === gameId);

    return index < 0 ? games : games.with(index, { ...games[index], ...changes });
  });
};

/** Adds a tag to those of a game, or takes it off. Another skill level replaces the one before. */
export const toggleGameTag = (tags: string[], tag: string): string[] => {
  if (tags.includes(tag)) {
    return tags.filter((other) => other !== tag);
  }

  const kept = SKILL_LEVELS.includes(tag) ? tags.filter((other) => !SKILL_LEVELS.includes(other)) : tags;

  return kept.length >= MAX_GAME_TAGS ? tags : [...kept, tag];
};
