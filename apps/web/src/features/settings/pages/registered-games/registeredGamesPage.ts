import { intl, t } from '@discord/i18n';
import { registeredGames } from '@discord/settings';
import { GameControllerIcon } from 'discord-mana';
import { AddedGames, CurrentGame } from '@/features/games';
import { category, custom, link, page, related } from '@/features/settings/lib/nodes/define';

const IGDB = 'https://www.igdb.com/about';

const currentGameCategory = category({
  key: 'registered_games_current_game_category',
  title: t.SETTINGS_GAMES_CURRENT_GAME_LABEL,
  items: [custom({ key: 'registered_games_current_game_setting', Component: CurrentGame })],
});

const addedGamesCategory = category({
  key: 'registered_games_added_games_category',
  title: t.SETTINGS_GAMES_ADDED_GAMES_LABEL,

  useDescription: () =>
    registeredGames.use('list').length > 0
      ? intl.format(t.SETTINGS_GAMES_IGDB_ATTRIBUTION, { igdbLink: IGDB })
      : intl.string(t.SETTINGS_GAMES_NO_GAMES_HEADER),

  items: [
    custom({ key: 'registered_games_added_games_setting', Component: AddedGames }),
    related({
      key: 'registered_games_related_settings',
      items: [
        link({
          key: 'registered_games_to_activity_privacy_navigator',
          to: 'activity_privacy_panel',
          description: t.REGISTERED_GAMES_TO_ACTIVITY_PRIVACY_NAVIGATOR_SUBTITLE,
        }),
      ],
    }),
  ],
});

/** Only in the desktop app, which can see what's open. */
export const registeredGamesPage = page({
  key: 'registered_games_panel',
  title: t.REGISTERED_GAMES,
  icon: GameControllerIcon,
  useIsShown: () => Boolean(window.desktop?.native),
  items: [currentGameCategory, addedGamesCategory],
});
