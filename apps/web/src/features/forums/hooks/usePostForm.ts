import { useStore } from 'zustand';
import { EMPTY_POST_FORM, postFormStore } from '@/features/forums/lib/postForm';

export const usePostForm = (forumId: string) => useStore(postFormStore, (forums) => forums[forumId] ?? EMPTY_POST_FORM);
