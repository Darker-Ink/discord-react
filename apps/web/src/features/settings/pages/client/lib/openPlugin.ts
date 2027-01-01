import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { usePlugin } from '@/features/plugins';
import { navigate } from '@/features/settings/lib/navigation/navigate';

export const PLUGIN_SETTINGS_PAGE = 'client_plugin_settings_panel';

/** The tree of settings can't change while the window is open, so all plugins share one page. */
const openPluginStore = createStore<{ file: string | null }>(() => ({ file: null }));

export const useOpenPlugin = () => usePlugin(useStore(openPluginStore, ({ file }) => file));

export const openPluginSettings = (file: string) => {
  openPluginStore.setState({ file });
  navigate(PLUGIN_SETTINGS_PAGE);
};
