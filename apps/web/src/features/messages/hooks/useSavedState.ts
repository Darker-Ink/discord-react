import type { Message } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Whether the user saved a message for later, and when they want to be reminded of it. */
export const useSavedState = ({ id }: Message) => {
  const isBookmark = useClientStore('savedMessages', ({ bookmarkIds }) => id in bookmarkIds);
  const dueAt = useClientStore('savedMessages', ({ saved }) => saved[id]?.save_data.due_at ?? null);

  return { isBookmark, dueAt: dueAt === null ? null : Date.parse(dueAt) };
};
