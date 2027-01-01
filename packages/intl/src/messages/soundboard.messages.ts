import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './soundboard' };

export default defineMessages({
  FAVORITES: 'Favorites',
  FAVORITES_LIMIT_REACHED_BODY: 'You cannot have more than {count} favorites.',
  FAVORITES_LIMIT_REACHED_TITLE: 'Oh no!',
  SEARCH_RESULTS_SECTION_LABEL: 'Search Results',
  SOUNDBOARD_CATEGORY_TOP_SOUNDS: 'Top Sounds in {guildName}',
  SOUNDBOARD_PLAY_SOUND: 'Play {emojiName} {soundName}',
  SOUNDBOARD_QUICK_ACCESS_PICKER_FAVORITE_TOOLTIP: 'Favorited',
  SOUNDBOARD_QUICK_ACCESS_PICKER_HEADER: 'Suggested Sounds',
  SOUNDBOARD_QUICK_ACCESS_PICKER_OPEN_FULL_PICKER: 'See All',
  SOUNDBOARD_SEARCH_EMPTY_STATE_BODY: 'No sounds match your search',
  SOUNDBOARD_SEARCH_PLACEHOLDER: 'Find the perfect sound',
  SOUNDBOARD_SOUND_ADD_SOUND: 'Add Sound',
  SOUNDBOARD_SOUND_FAVORITE_SOUND: 'Favorite {emojiName} {soundName}',
  SOUNDBOARD_SOUND_PREVIEW_SOUND: 'Preview {emojiName} {soundName}',
  SOUNDBOARD_SOUND_SECTION_DEFAULTS: 'Discord Sounds',
  SOUNDBOARD_SOUND_UNFAVORITE_SOUND: 'Favorite {emojiName} {soundName}',
  SOUNDBOARD_SOUND_UPLOAD_BUTTON_DISABLED: "You don't have permissions to upload sounds to this server.",
  USER_SETTINGS_INCOMING_SOUNDBOARD_VOLUME: 'Incoming Soundboard Volume',
});
