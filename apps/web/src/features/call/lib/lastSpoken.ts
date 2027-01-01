import { client } from '@/shared/lib/client';

/** When someone was heard last, by user, in milliseconds. */
const times = new Map<string, number>();

client.stores.speaking.subscribe(({ voice }, { voice: previous }) => {
  const now = Date.now();

  for (const userId of Object.keys(previous)) {
    if (!voice[userId]) {
      times.set(userId, now);
    }
  }
});

/** 0 for someone who didn't say anything yet. */
export const getLastSpoken = (userId: string) => times.get(userId) ?? 0;
