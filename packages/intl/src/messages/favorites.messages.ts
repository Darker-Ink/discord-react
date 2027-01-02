import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './favorites' };

export default defineMessages({
  DELETE_CATEGORY_SUBTEXT: 'Channels will be uncategorized',
  FAVORITES_GUILD_ADD_TO_CATEGORY: 'Add to Category',
  FAVORITES_GUILD_CONTEXT_MENU_HIDE_SERVER: 'Hide Favorites',
  FAVORITES_GUILD_CONTEXT_MENU_RESET_SERVER: 'Reset Favorites',
  FAVORITES_GUILD_EMPTY_BODY: 'Bring your most-used channels and DMs together for quick access.',
  FAVORITES_GUILD_EMPTY_SIDEBAR_BODY_V2:
    'Right-click any channel or DM and [add to your Favorites](onClick) for quick access.',
  FAVORITES_GUILD_EMPTY_SIDEBAR_TITLE: 'Fill up your Favorites',
  FAVORITES_GUILD_EMPTY_TITLE: 'Your favorite conversations, all in one place.',
  FAVORITES_GUILD_GO_TO_SERVER: 'Go to Server',
  FAVORITES_GUILD_NAME: 'Favorites',
});
