import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

interface MemberListState {
  isShown: boolean;
}

const store = createStore<MemberListState>()(
  persist((): MemberListState => ({ isShown: false }), {
    name: 'discord-react:member-list',
    storage: createJSONStorage(() => localStorage),
  }),
);

/** Whether the user wants to see the member list. It's the same for every channel. */
export const useMemberListShown = () => useStore(store, ({ isShown }) => isShown);

export const toggleMemberList = () => store.setState(({ isShown }) => ({ isShown: !isShown }));
