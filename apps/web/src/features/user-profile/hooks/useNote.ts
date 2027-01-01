import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** What the user wrote about someone. Undefined while it loads. */
export const useNote = (userId: string) => {
  useEffect(() => void client.users.loadNote(userId).catch(() => undefined), [userId]);

  return useClientStore('notes', ({ notes }) => notes[userId]);
};
