import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button, ChatIcon } from 'discord-mana';
import { useStore } from 'zustand';
import { uploadStore } from '@/features/composer/lib/uploads';
import { usePostForm } from '@/features/forums/hooks/usePostForm';
import { usePostDraft } from '@/features/forums/hooks/usePostDraft';
import { useThreadCooldown } from '@/features/forums/hooks/useThreadCooldown';
import { needsTag } from '@/features/forums/lib/needsTag';
import { useCanSend } from '@/shared/hooks/useCanSend';

/** "New Post" opens the form, "Post" sends it. */
export const SubmitPostButton = ({ forum }: { forum: Channel }) => {
  const canPost = useCanSend(forum);
  const form = usePostForm(forum.id);
  const [draft] = usePostDraft(forum.id);
  const hasFiles = useStore(uploadStore, (uploads) => (uploads[forum.id]?.length ?? 0) > 0);
  const isSlowed = useThreadCooldown(forum) > 0;

  const hasMessage = draft.trim() !== '' || hasFiles;
  const isComplete = hasMessage && form.name.trim() !== '' && !needsTag(forum, form, hasMessage);

  return (
    <Button
      type="submit"
      variant="primary"
      size="sm"
      icon={ChatIcon}
      text={intl.string(form.isOpen ? t.SUBMIT_POST : t.NEW_FORUM_POST_NEW)}
      loading={form.isSubmitting}
      disabled={!canPost || (form.isOpen && (!isComplete || isSlowed))}
    />
  );
};
