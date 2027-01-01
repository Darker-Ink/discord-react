import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

/** The parts of a community's safety page. */
export type SafetySection = 'overview' | 'raids' | 'spam' | 'automod' | 'permissions';

const view = createStore<{ section: SafetySection }>(() => ({ section: 'overview' }));

export const useSafetySection = () => useStore(view, (state) => state.section);

export const openSafetySection = (section: SafetySection) => view.setState({ section });
