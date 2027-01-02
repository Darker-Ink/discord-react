import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';

/** Channels that the user doesn't want as resources, by server. They aren't suggested again. */
export const dismissedResources = createStore<{ byGuild: Record<string, string[]> }>()(
  persist((): { byGuild: Record<string, string[]> } => ({ byGuild: {} }), {
    name: 'discord-react:dismissed-resources',
    storage: createServerStorage(),
  }),
);
