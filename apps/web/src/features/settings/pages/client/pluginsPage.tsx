import { intl, t } from '@discord/i18n';
import { PuzzlePieceIcon } from 'discord-mana';
import { refreshPlugins } from '@/features/plugins';
import { category, custom, nestedPage, page } from '@/features/settings/lib/nodes/define';
import { PluginButtons } from './components/PluginButtons';
import { PluginList } from './components/PluginList';
import { PluginSettings } from './components/PluginSettings';
import { PLUGIN_SETTINGS_PAGE, useOpenPlugin } from './lib/openPlugin';

/** The settings of the plugin that was picked in the list. */
const settingsPage = nestedPage({
  key: 'client_plugin_settings_nested_panel',
  isRowHidden: true,

  page: page({
    key: PLUGIN_SETTINGS_PAGE,
    useTitle: () => useOpenPlugin()?.info?.name ?? intl.string(t.CLIENT_SETTINGS_PLUGINS),

    items: [
      category({
        key: 'client_plugin_settings_category',
        items: [custom({ key: 'client_plugin_settings', Component: PluginSettings })],
      }),
    ],
  }),
});

export const pluginsPage = page({
  key: 'client_plugins_panel',
  title: t.CLIENT_SETTINGS_PLUGINS,
  icon: PuzzlePieceIcon,
  onShow: () => void refreshPlugins(),

  items: [
    category({
      key: 'client_plugins_category',
      title: t.CLIENT_PLUGINS_INSTALLED,
      description: t.CLIENT_PLUGINS_DESCRIPTION,
      useTrailing: () => <PluginButtons />,

      items: [
        custom({
          key: 'client_plugins_list',
          getSearchTerms: () => [intl.string(t.CLIENT_SETTINGS_PLUGINS)],
          Component: PluginList,
        }),
        settingsPage,
      ],
    }),
  ],
});
