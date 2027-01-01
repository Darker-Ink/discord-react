import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

/** In pixels. */
export const MIN_CALL_HEIGHT = 230;

/** What the messages under it keep. */
const CHAT_HEIGHT = 200;

/** As high as the user dragged it, the same for every DM. Null until they do. */
const heights = createStore<{ height: number | null }>()(
  persist(() => ({ height: null as number | null }), {
    name: 'discord-react:call-height',
    storage: createJSONStorage(() => localStorage),
  }),
);

/** The DMs where the call covers the messages. */
const hiddenChats = createStore<Record<string, boolean>>()(() => ({}));

export const getMaxCallHeight = (windowHeight: number) => Math.max(MIN_CALL_HEIGHT, windowHeight - CHAT_HEIGHT);

export const useCallHeight = () => useStore(heights, ({ height }) => height);

export const saveCallHeight = (height: number) => heights.setState({ height });

export const useIsChatHidden = (channelId: string) => useStore(hiddenChats, (state) => state[channelId] ?? false);

export const setChatHidden = (channelId: string, isHidden: boolean) => hiddenChats.setState({ [channelId]: isHidden });
