import { useStore } from 'zustand';
import { playing } from '@/features/soundboard/lib/soundPlayer';

/** Whether someone in the user's call plays a sound right now. */
export const useIsSoundPlaying = (soundId: string) => useStore(playing, ({ sounds }) => (sounds[soundId] ?? 0) > 0);

/** Whether a sound of this person is playing in the user's call. */
export const useIsPlayingSound = (userId: string) => useStore(playing, ({ users }) => (users[userId] ?? 0) > 0);
