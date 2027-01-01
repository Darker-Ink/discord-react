import { createStore } from 'zustand/vanilla';
import type { ChannelPageKey } from './pageList';

interface ChannelSettingsState {
  channelId: string;
  page: ChannelPageKey;
}

/** What the settings that are open show. */
export const channelSettingsStore = createStore<ChannelSettingsState>(() => ({ channelId: '', page: 'overview' }));
