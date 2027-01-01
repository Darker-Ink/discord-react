import { intl, t } from '@discord/i18n';
import { MagnifyingGlassIcon, MenuItem } from 'discord-mana';

/** Only in the desktop app. Browsers have a menu of their own. Menus read their children, so it isn't a component. */
export const renderSearchItem = (text: string) => {
  if (!window.desktop || !text) {
    return null;
  }

  return (
    <MenuItem
      id="search-google"
      label={intl.string(t.SEARCH_WITH_GOOGLE)}
      leadingAccessory={{ type: 'icon', icon: MagnifyingGlassIcon }}
      action={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(text)}`, '_blank', 'noopener')}
    />
  );
};
