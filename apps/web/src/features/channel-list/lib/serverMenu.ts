import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

/** The menu under the server's name. Only one server is open at a time. */
const store = createStore(() => ({ isOpen: false }));

export const setServerMenuOpen = (isOpen: boolean) => store.setState({ isOpen });

export const useIsServerMenuOpen = () => useStore(store, ({ isOpen }) => isOpen);
