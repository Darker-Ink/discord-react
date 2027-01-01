import { intl, t } from '@discord-react/intl';
import { MenuItem } from 'discord-mana';

/** Commands for people aren't loaded yet, so it always says that there are none. */
export const renderAppsItem = () => (
  <MenuItem id="apps" label={intl.string(t.APPS)}>
    <MenuItem id="menu-commands-empty" label={intl.string(t.APPLICATION_COMMAND_NO_COMMANDS)} disabled />
  </MenuItem>
);
