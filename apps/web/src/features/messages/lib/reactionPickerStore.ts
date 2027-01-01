import { createStore } from 'zustand';

/** The message whose picker in the toolbar is open. Its menu and its keys open that one too. */
export const reactionPickerStore = createStore<{ messageId: string | null }>(() => ({ messageId: null }));

export const openReactionPicker = (messageId: string) => reactionPickerStore.setState({ messageId });

export const closeReactionPicker = () => reactionPickerStore.setState({ messageId: null });
