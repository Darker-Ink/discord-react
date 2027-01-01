import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { type ChannelTextAreaHandle, Text } from 'discord-mana';
import { useEffect, useRef, type FormEvent } from 'react';
import { useStore } from 'zustand';
import { useCanUpload } from '@/features/composer/hooks/useCanUpload';
import { useContentWarning } from '@/features/composer/hooks/useContentWarning';
import { clearUploads, uploadStore } from '@/features/composer/lib/uploads';
import { usePostDraft } from '@/features/forums/hooks/usePostDraft';
import { usePostForm } from '@/features/forums/hooks/usePostForm';
import { useSubmitPost } from '@/features/forums/hooks/useSubmitPost';
import { openPostForm } from '@/features/forums/lib/openPostForm';
import { needsTag } from '@/features/forums/lib/needsTag';
import { EMPTY_POST_FORM, postFormStore } from '@/features/forums/lib/postForm';
import { client } from '@/shared/lib/client';
import { FormIcon } from './FormIcon';
import { GuidelinesButton } from './GuidelinesButton';
import styles from './PostForm.module.css';
import { PostFormControls } from './PostFormControls';
import { AddMediaButton, PostFiles } from './PostMedia';
import { PostPreview } from './PostPreview';
import { PostTags } from './PostTags';
import { PostTextField } from './PostTextField';
import { PostTitleField } from './PostTitleField';
import { SubmitPostButton } from './SubmitPostButton';

interface PostFormProps {
  forum: Channel;
  isSearching: boolean;
}

/** The bar at the top of a forum. It searches, and turns into the form for a new post. */
export const PostForm = ({ forum, isSearching }: PostFormProps) => {
  const { id } = forum;
  const formRef = useRef<HTMLFormElement>(null);
  const textRef = useRef<ChannelTextAreaHandle>(null);
  const form = usePostForm(id);
  const [draft] = usePostDraft(id);
  const hasFiles = useStore(uploadStore, (uploads) => id in uploads);
  const canUpload = useCanUpload(forum);
  const { askAboutWarning, warningPopout } = useContentWarning(formRef);
  const submit = useSubmitPost(forum, askAboutWarning);
  const shouldFocusText = useRef(false);

  const hasText = draft.trim() !== '';
  const hasDraft = form.isStarted && (form.name.trim() !== '' || hasText || hasFiles);
  const isTagMissing = form.isOpen && needsTag(forum, form, hasText || hasFiles);

  // The text isn't there yet when the form only opens now.
  useEffect(() => {
    if (form.isOpen && shouldFocusText.current) {
      shouldFocusText.current = false;
      textRef.current?.focus();
    }
  }, [form.isOpen]);

  const focusText = () => {
    shouldFocusText.current = !textRef.current;
    textRef.current?.focus();
  };

  const clear = () => {
    postFormStore.setState({ [id]: EMPTY_POST_FORM });
    client.drafts.clear(id, 'thread');
    clearUploads(id);
  };

  // What was written before is there again after a click anywhere.
  const onClick = () => {
    if (!form.isOpen && (hasDraft || hasText || hasFiles)) {
      openPostForm(forum);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit();
  };

  return (
    <form
      ref={formRef}
      className={styles.form}
      aria-label={intl.string(t.NEW_FORUM_POST_NEW)}
      onClick={onClick}
      onSubmit={onSubmit}
    >
      <div className={styles.top}>
        <div className={styles.icon}>
          <FormIcon
            isOpen={form.isOpen}
            isLoading={isSearching || form.isSubmitting}
            hasDraft={hasDraft}
            onClear={clear}
          />
        </div>

        <div className={styles.fields}>
          <div className={styles.title}>
            <PostTitleField forum={forum} onFocusText={focusText} />

            {!form.isOpen && (
              <div className={styles.buttons}>
                <GuidelinesButton forum={forum} />
                <SubmitPostButton forum={forum} />
              </div>
            )}
          </div>

          {form.isOpen &&
            (form.isPreviewing ? <PostPreview text={draft} /> : <PostTextField ref={textRef} forum={forum} />)}

          {form.isOpen && <PostFiles forum={forum} />}
        </div>

        {form.isOpen && canUpload && <AddMediaButton forum={forum} />}
      </div>

      {form.isOpen && (
        <div className={styles.bottom}>
          <PostTags forum={forum} />
          <div className={styles.divider} />
          <PostFormControls forum={forum} editorRef={textRef} />

          {isTagMissing && (
            <Text className={styles.tagError} variant="body-sm/medium" color="text-feedback-critical">
              {intl.string(t.FORUM_POST_TAG_REQUIRED_ERROR)}
            </Text>
          )}
        </div>
      )}

      {warningPopout}
    </form>
  );
};
