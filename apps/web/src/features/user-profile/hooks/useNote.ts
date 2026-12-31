import { useEffect } from 'react';
import { useStore } from 'zustand';
import { loadNote, noteStore } from '@/features/user-profile/lib/noteStore';

/** What the user wrote about someone. Undefined while it loads. */
export const useNote = (userId: string) => {
  useEffect(() => void loadNote(userId), [userId]);

  return useStore(noteStore, (notes) => notes[userId]);
};
