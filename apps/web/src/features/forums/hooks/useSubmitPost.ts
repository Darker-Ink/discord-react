import { Permissions, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { getContentWarning, type ContentWarning } from '@/features/composer/lib/contentWarnings';
import { recordSentEmojis } from '@/features/composer/lib/recordSentEmojis';
import { clearUploads, explainUploadProblem, toOutgoingFile, uploadStore } from '@/features/composer/lib/uploads';
import { changePostForm, EMPTY_POST_FORM, getPostForm, postFormStore } from '@/features/forums/lib/postForm';
import { getPostErrors } from '@/features/forums/lib/postErrors';
import { needsTag } from '@/features/forums/lib/needsTag';
import { openCreatedPost } from '@/features/forums/lib/openPost';
import { openPostForm } from '@/features/forums/lib/openPostForm';
import { rememberGuidelines } from '@/features/forums/lib/seenGuidelines';
import { client } from '@/shared/lib/client';
import { getPermissions } from '@/shared/lib/getPermissions';

type AskAboutWarning = (warning: ContentWarning) => Promise<boolean>;

const getDraft = (forumId: string) => client.stores.drafts.getState().drafts[forumId]?.thread?.text ?? '';

const isSlowed = ({ id, rate_limit_per_user: seconds = 0 }: Channel) => {
  const until = client.stores.slowmode.getState().thread[id] ?? 0;

  return seconds > 0 && until > Date.now() && !getPermissions(id).can(Permissions.BypassSlowmode);
};

/** Makes the post, or opens the form when it isn't there yet. */
export const useSubmitPost = (forum: Channel, askAboutWarning: AskAboutWarning) => {
  const { id } = forum;

  return async () => {
    const { isOpen, isSubmitting, name, tagIds } = getPostForm(id);

    if (!isOpen) {
      openPostForm(forum);

      return;
    }

    if (isSubmitting) {
      return;
    }

    const content = getDraft(id).trim();
    const uploads = uploadStore.getState()[id] ?? [];
    const isNameMissing = name.length === 0;
    const isMessageMissing = content === '' && uploads.length === 0;

    changePostForm(id, {
      nameError: isNameMissing ? intl.string(t.FORUM_POST_EMPTY_TITLE_ERROR) : null,
      messageError: isMessageMissing ? intl.string(t.FORUM_POST_EMPTY_MESSAGE_ERROR) : null,
    });

    if (isNameMissing || isMessageMissing || needsTag(forum, { name, tagIds }, !isMessageMissing) || isSlowed(forum)) {
      return;
    }

    const warning = getContentWarning(forum, content);

    if ((warning && !(await askAboutWarning(warning))) || explainUploadProblem(id, uploads)) {
      return;
    }

    changePostForm(id, { isSubmitting: true });

    try {
      const postId = await client.threads.createPost(id, {
        name,
        tagIds,
        message: { content, files: uploads.map(toOutgoingFile) },
      });

      recordSentEmojis(content);
      client.drafts.clear(id, 'thread');
      clearUploads(id);
      rememberGuidelines(id);
      postFormStore.setState({ [id]: EMPTY_POST_FORM });
      client.threads.refresh(id);
      openCreatedPost(postId);
    } catch (error) {
      changePostForm(id, { isSubmitting: false, ...getPostErrors(error) });
    }
  };
};
