import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem, WindowLaunchIcon } from 'discord-mana';
import { openApps } from '@/features/discovery';
import { openServerSettings } from '@/features/server-settings';
import {
  canOpenPage,
  isPageBuilt,
  SERVER_PAGE_KEYS,
  SERVER_PAGES,
  type ServerPageKey,
} from '@/features/server-settings/lib/pageList';

/** After this comes a link to something that isn't a page. */
const BEFORE_DIRECTORY: ServerPageKey = 'integrations';

/** The menu item for a server's settings. Menus read their children, so it's no component. */
export const renderGuildSettingsItem = (guild: Guild, canAny: (...permissions: bigint[]) => boolean) => {
  const keys = SERVER_PAGE_KEYS.filter((key) => canOpenPage(key, guild, canAny));
  const end = SERVER_PAGE_KEYS.indexOf(BEFORE_DIRECTORY);

  const renderPage = (key: ServerPageKey) => (
    <MenuItem
      key={key}
      id={`settings-${key}`}
      label={intl.string(SERVER_PAGES[key].label)}
      action={isPageBuilt(key) ? () => openServerSettings(guild.id, key) : undefined}
    />
  );

  return (
    <MenuItem
      key="settings"
      id="settings"
      label={intl.string(t.SERVER_SETTINGS)}
      action={() => openServerSettings(guild.id)}
    >
      {keys.filter((key) => SERVER_PAGE_KEYS.indexOf(key) <= end).map(renderPage)}

      <MenuItem
        key="app-directory"
        id="settings-app-directory"
        label={intl.string(t.APP_DIRECTORY)}
        trailingIndicator={{ type: 'icon', icon: WindowLaunchIcon }}
        action={openApps}
      />

      {keys.filter((key) => SERVER_PAGE_KEYS.indexOf(key) > end).map(renderPage)}
    </MenuItem>
  );
};
