import { ProfileWidgetType, type GameWidgetType } from '@core/constants';
import { POPULAR_GAME_IDS } from '@core/games';
import type { SuggestedGames } from '@core/stores';
import type { ProfileWidget } from '@core/types';
import { isGamesWidget } from './readWidgets';

/**
 * The games to offer for a widget, best first: the ones Discord thinks the user plays, then popular ones. Games that
 * are on the profile already aren't in it.
 */
export const getSuggestedGameIds = (
  type: GameWidgetType,
  widgets: ProfileWidget[],
  suggestions: SuggestedGames | undefined,
): string[] => {
  const used = new Set(widgets.filter(isGamesWidget).flatMap(({ data }) => data.games.map(({ game_id: id }) => id)));
  const own = type === ProfileWidgetType.WantToPlayGames ? suggestions?.wantToPlay : suggestions?.played;

  return [...new Set([...(own ?? []), ...POPULAR_GAME_IDS])].filter((id) => !used.has(id));
};
