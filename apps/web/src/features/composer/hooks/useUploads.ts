import type { CommandOptionUpload } from 'discord-mana';
import { useStore } from 'zustand';
import { uploadStore } from '@/features/composer/lib/uploads';

const NONE: CommandOptionUpload[] = [];

/** The files that go with the next message. */
export const useUploads = (channelId: string) => useStore(uploadStore, (state) => state[channelId]) ?? NONE;
