import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** The events whose card in their channel the user closed, also after a restart. */
export const useDismissedPrompts = create<Record<string, true>>()(
  persist(() => ({}), {
    name: 'discord-react:event-prompts',
    storage: createJSONStorage(() => localStorage),
  }),
);

export const dismissPrompt = (eventId: string) => useDismissedPrompts.setState({ [eventId]: true });
