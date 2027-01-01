import { APIError, ErrorCode } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import type { PostForm } from './postForm';

type FormErrors = Partial<Pick<PostForm, 'nameError' | 'messageError'>>;

/** Where it shows why Discord didn't take a post. Other failures have nothing to show, like in Discord. */
export const getPostErrors = (error: unknown): FormErrors => {
  if (!(error instanceof APIError)) {
    return {};
  }

  const blockedText = error.message || intl.string(t.FORUM_POST_AUTOMOD_ERROR);

  switch (error.code) {
    case ErrorCode.AutomodTitleBlocked:
      return { nameError: blockedText };

    case ErrorCode.AutomodMessageBlocked:
      return { messageError: blockedText };

    default:
      return 'name' in error.fields ? { nameError: intl.string(t.FORUM_POST_EMPTY_TITLE_ERROR) } : {};
  }
};
