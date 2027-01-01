import { createStore } from 'zustand/vanilla';
import type { ServerPageKey } from './pageList';

interface ServerSettingsState {
  guildId: string;
  page: ServerPageKey;

  /** For the page of the roles, when it opens with one of them. */
  roleId?: string;
}

/** What the settings that are open show. */
export const serverSettingsStore = createStore<ServerSettingsState>(() => ({ guildId: '', page: 'profile' }));
