import { create } from 'zustand';

/** The stages and events whose notice the user closed. They come back with the next start of the app. */
export const useHiddenNotices = create<Record<string, true>>(() => ({}));

export const hideNotice = (id: string) => useHiddenNotices.setState({ [id]: true });
