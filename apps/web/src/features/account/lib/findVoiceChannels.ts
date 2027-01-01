import { getData } from './quickSwitcher/getData';
import { searchQuickSwitcher } from './quickSwitcher/searchQuickSwitcher';
import type { ChannelEntry } from './quickSwitcher/types';

/** Searches the voice channels of every server. Without a search, it's the ones of the open server. */
export const findVoiceChannels = (query: string): (ChannelEntry & { id: string })[] => {
  const data = getData();

  if (query === '' && !data.currentGuild) {
    return [];
  }

  return searchQuickSwitcher(`!${query}`, data).flatMap((row) => (row.type === 'voiceChannel' ? row : []));
};
