import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';

interface SeenGuidelines {
  ids: string[];
}

/** The forums where the user made a post. The guidelines open by themselves until then. */
const seenStore = createStore<SeenGuidelines>()(
  persist((): SeenGuidelines => ({ ids: [] }), {
    name: 'discord-react:seen-guidelines',
    storage: createServerStorage(),
  }),
);

export const hasSeenGuidelines = (forumId: string) => seenStore.getState().ids.includes(forumId);

export const rememberGuidelines = (forumId: string) => {
  if (!hasSeenGuidelines(forumId)) {
    seenStore.setState(({ ids }) => ({ ids: [...ids, forumId] }));
  }
};
