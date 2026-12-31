import { MenuItem } from 'discord-mana';

/** Commands for people aren't loaded yet, so it always says that there are none. */
export const renderAppsItem = () => (
  <MenuItem id="apps" label="Apps">
    <MenuItem id="menu-commands-empty" label="No Commands Available" disabled />
  </MenuItem>
);
