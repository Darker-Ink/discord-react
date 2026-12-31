import { MenuItem } from 'discord-mana';

const PAGES = ['Server Profile', 'Engagement', 'Emoji', 'Stickers', 'Soundboard', 'App Directory'];

/** The menu item for a server's settings, which don't exist yet. Menus read their children, so it's no component. */
export const renderGuildSettingsItem = () => (
  <MenuItem key="settings" id="settings" label="Server Settings">
    {PAGES.map((page) => (
      <MenuItem key={page} id={`settings-${page}`} label={page} />
    ))}
  </MenuItem>
);
