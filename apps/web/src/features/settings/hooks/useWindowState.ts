import { useStore } from 'zustand';
import { windowStore } from '@/features/settings/lib/navigation/windowStore';

type WindowState = ReturnType<typeof windowStore.getState>;

/** Something of what the settings window shows. */
export const useWindowState = <Selected>(selector: (state: WindowState) => Selected) => useStore(windowStore, selector);
