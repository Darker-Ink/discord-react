import { createStore } from 'zustand/vanilla';
import type { ServerPageKey } from './pageList';

interface ServerSettingsState {
  guildId: string;
  page: ServerPageKey;
}

/** What the settings that are open show. */
export const serverSettingsStore = createStore<ServerSettingsState>(() => ({ guildId: '', page: 'profile' }));
