import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './games' };

export default defineMessages({
  PRIVACY_TO_REGISTERED_GAMES_NAVIGATOR_SUBTITLE:
    'You may {also, select, true {also }other {}}be sharing activity from {count, plural, one {# game} other {# games}} you play{nameCount, plural, =0 {} one {, including **{game1}**} other {, including **{game1}** and **{game2}**}}. Restrict sharing on a game-by-game basis.',
  REGISTERED_GAMES: 'Registered Games',
  REGISTERED_GAMES_TO_ACTIVITY_PRIVACY_NAVIGATOR_SUBTITLE:
    'Control who sees activity information from games and connected apps I use.',
  SETTINGS_GAMES_ADDED_GAMES_LABEL: 'Added Games',
  SETTINGS_GAMES_ADD_GAME: 'Add it!',
  SETTINGS_GAMES_CURRENT_GAME_LABEL: 'Current Game',
  SETTINGS_GAMES_IGDB_ATTRIBUTION:
    'Some information about games (such as genre or cover art) is provided by [IGDB]({igdbLink}).',
  SETTINGS_GAMES_LAST_PLAYED: 'Last played **{when}**',
  SETTINGS_GAMES_NOT_SEEING_GAME: 'Not seeing your game?',
  SETTINGS_GAMES_NOW_PLAYING_STATE: 'Now playing!',
  SETTINGS_GAMES_NO_GAMES_HEADER: 'No games added',
  SETTINGS_GAMES_NO_GAME_DETECTED: 'No game detected',
  SETTINGS_GAMES_TOGGLE_DETECTION: 'Toggle detection',
  SETTINGS_GAMES_VERIFIED_ICON: 'Verified',
});
