import { getMessageLimit, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChannelTextArea, type ChannelTextAreaHandle } from 'discord-mana';
import type { ClipboardEvent, KeyboardEvent, Ref } from 'react';
import { useCanUpload } from '@/features/composer/hooks/useCanUpload';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { POST_INPUT } from '@/features/composer/lib/inputType';
import { addUploads } from '@/features/composer/lib/uploads';
import { usePostDraft } from '@/features/forums/hooks/usePostDraft';
import { usePostForm } from '@/features/forums/hooks/usePostForm';
import { closePostForm } from '@/features/forums/lib/postForm';
import { FieldError } from '@/shared/components/FieldError';
import { useCanSend } from '@/shared/hooks/useCanSend';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import styles from './PostTextField.module.css';

interface PostTextFieldProps {
  forum: Channel;
  ref: Ref<ChannelTextAreaHandle>;
}

/** The first message of the post. */
export const PostTextField = ({ forum, ref }: PostTextFieldProps) => {
  const { id } = forum;
  const [draft, setDraft] = usePostDraft(id);
  const { messageError, isSubmitting } = usePostForm(id);
  const canPost = useCanSend(forum);
  const canUpload = useCanUpload(forum);
  const emojiPicker = useEmojiPicker(forum);
  const resolvers = useEditorResolvers(forum, emojiPicker.guilds);
  const shownError = draft.trim() === '' ? messageError : null;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !isSubmitting) {
      closePostForm(id);
    }
  };

  const onPaste = ({ clipboardData }: ClipboardEvent) => {
    const files = [...clipboardData.files];

    if (files.length > 0 && canUpload) {
      addUploads(id, files);
    }

    return files.length > 0;
  };

  return (
    <div className={styles.field}>
      <ChannelTextArea
        ref={ref}
        className={styles.input}
        innerClassName={styles.inner}
        type={POST_INPUT}
        guildId={forum.guild_id}
        channelId={id}
        value={draft}
        placeholder={intl.string(t.FORUM_POST_MESSAGE_PLACEHOLDER)}
        disabled={!canPost}
        maxCharacterCount={getMessageLimit(useCurrentUser())}
        resolvers={resolvers}
        highlighted={shownError !== null}
        renderAttachButton={() => null}
        renderButtons={() => null}
        onPaste={onPaste}
        onChange={setDraft}
        onKeyDown={onKeyDown}
      />

      <FieldError error={shownError} />
    </div>
  );
};
