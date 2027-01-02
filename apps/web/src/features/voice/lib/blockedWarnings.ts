import { DAY, HOUR } from '@discord/core';
import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

/** How long nobody is warned about, and how long one person isn't, after the user said that it's fine. */
const EVERYONE_PAUSE = HOUR;

const PERSON_PAUSE = 2 * DAY;

interface WarningsState {
  /** By user id, in milliseconds. */
  acceptedAt: Record<string, number>;
}

const store = createStore<WarningsState>()(
  persist(() => ({ acceptedAt: {} }), {
    name: 'discord-react:blocked-voice-warnings',
    storage: createServerStorage(),
  }),
);

clearOnLogout(store);

/** Whether the user should know that these people are in the channel. */
export const shouldWarnAbout = (userIds: string[]) => {
  const { acceptedAt } = store.getState();
  const now = Date.now();
  const lastAccepted = Math.max(0, ...Object.values(acceptedAt));

  return (
    now - lastAccepted > EVERYONE_PAUSE && userIds.some((userId) => now - (acceptedAt[userId] ?? 0) > PERSON_PAUSE)
  );
};

export const acceptBlocked = (userIds: string[]) => {
  const now = Date.now();

  store.setState(({ acceptedAt }) => ({
    acceptedAt: { ...acceptedAt, ...Object.fromEntries(userIds.map((userId) => [userId, now])) },
  }));
};
