import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

export interface PostForm {
  /** Closed, the name searches the posts. */
  isOpen: boolean;

  /** It was open before. What's in it waits to be finished, and the name doesn't search anymore. */
  isStarted: boolean;

  name: string;
  tagIds: string[];
  nameError: string | null;
  messageError: string | null;
  isSubmitting: boolean;
  isPreviewing: boolean;
  areGuidelinesOpen: boolean;
}

export const EMPTY_POST_FORM: PostForm = {
  isOpen: false,
  isStarted: false,
  name: '',
  tagIds: [],
  nameError: null,
  messageError: null,
  isSubmitting: false,
  isPreviewing: false,
  areGuidelinesOpen: false,
};

/** The post that the user is writing in each forum. Its text is with the other drafts. */
export const postFormStore = createStore<Record<string, PostForm>>()(() => ({}));

export const getPostForm = (forumId: string) => postFormStore.getState()[forumId] ?? EMPTY_POST_FORM;

export const changePostForm = (forumId: string, changes: Partial<PostForm>) => {
  postFormStore.setState({ [forumId]: { ...getPostForm(forumId), ...changes } });
};

/** What's written stays for the next time. */
export const closePostForm = (forumId: string) => {
  changePostForm(forumId, { isOpen: false, isPreviewing: false, nameError: null, messageError: null });
};

export const toggleGuidelines = (forumId: string) => {
  changePostForm(forumId, { areGuidelinesOpen: !getPostForm(forumId).areGuidelinesOpen });
};

clearOnLogout(postFormStore);
