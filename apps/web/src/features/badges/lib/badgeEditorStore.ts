import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

const store = createStore(() => ({ isOpen: false }));

/** Whether the popout on the user's own profile that changes their badges is open. */
export const useBadgeEditorOpen = () => useStore(store, ({ isOpen }) => isOpen);

export const setBadgeEditorOpen = (isOpen: boolean) => store.setState({ isOpen });
