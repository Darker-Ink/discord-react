import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';

/** The events whose card in their channel the user closed, also after a restart. */
export const useDismissedPrompts = create<Record<string, true>>()(
  persist(() => ({}), {
    name: 'discord-react:event-prompts',
    storage: createServerStorage(),
  }),
);

export const dismissPrompt = (eventId: string) => useDismissedPrompts.setState({ [eventId]: true });
