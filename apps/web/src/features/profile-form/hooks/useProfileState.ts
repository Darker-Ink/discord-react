import { useStore } from 'zustand';
import { profileStore } from '@/features/profile-form/lib/profileStore';

type ProfileState = ReturnType<typeof profileStore.getState>;

export const useProfileState = <Value>(select: (state: ProfileState) => Value) => useStore(profileStore, select);
