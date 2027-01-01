import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

/** Whether the card about the profiles of servers was closed on this device. */
export const serverHintStore = createStore(
  persist(() => ({ isDismissed: false }), {
    name: 'server-profile-hint',
    storage: createJSONStorage(() => localStorage),
  }),
);
