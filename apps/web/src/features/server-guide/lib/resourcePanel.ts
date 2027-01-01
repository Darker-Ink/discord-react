import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import type { MouseEvent } from 'react';
import { navigate } from 'wouter/use-browser-location';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { getChannelPath } from '@/shared/lib/routes';

/** The channel that's open next to the server guide. */
const store = createStore<{ channelId: string | null }>()(() => ({ channelId: null }));

clearOnLogout(store);

export const useResourcePanel = () => useStore(store, ({ channelId }) => channelId);

export const closeResource = () => store.setState({ channelId: null });

/** Opens it next to the guide, or in its place with Shift. Both start at the first message. */
export const openResource = (guildId: string, channelId: string, { shiftKey }: Pick<MouseEvent, 'shiftKey'>) => {
  if (shiftKey) {
    // No message has the id of the channel, and all of them come after it.
    navigate(getChannelPath(guildId, channelId, channelId));
  } else {
    store.setState({ channelId });
  }
};
