import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { EyeIcon, EyeSlashIcon, IconButton, Tooltip, type ChannelTextAreaHandle } from 'discord-mana';
import type { RefObject } from 'react';
import { SlowModeStatus } from '@/features/composer/components/SlowModeStatus';
import { usePostDraft } from '@/features/forums/hooks/usePostDraft';
import { usePostForm } from '@/features/forums/hooks/usePostForm';
import { changePostForm } from '@/features/forums/lib/postForm';
import { EmojiButton } from '@/shared/components/EmojiButton';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { GuidelinesButton } from './GuidelinesButton';
import styles from './PostFormControls.module.css';
import { SubmitPostButton } from './SubmitPostButton';

interface PostFormControlsProps {
  forum: Channel;
  editorRef: RefObject<ChannelTextAreaHandle | null>;
}

/** The buttons under the form. */
export const PostFormControls = ({ forum, editorRef }: PostFormControlsProps) => {
  const { name, isPreviewing } = usePostForm(forum.id);
  const [draft] = usePostDraft(forum.id);
  const emojiPicker = useEmojiPicker(forum);
  const previewLabel = intl.string(isPreviewing ? t.EXIT_PREVIEW : t.PREVIEW);

  return (
    <div className={styles.controls}>
      <EmojiButton
        {...emojiPicker}
        guildId={forum.guild_id}
        align="left"
        onSelect={({ id, name: emojiName, animated }) => {
          const text = id ? `<${animated ? 'a' : ''}:${emojiName}:${id}>` : emojiName;

          editorRef.current?.insertText(text, text, true);
          editorRef.current?.focus();
        }}
      />

      <div className={styles.end}>
        <SlowModeStatus channel={forum} isEmphasized={false} />
        <GuidelinesButton forum={forum} />

        {name.trim() !== '' && draft.trim() !== '' && (
          <Tooltip text={previewLabel}>
            <IconButton
              icon={isPreviewing ? EyeSlashIcon : EyeIcon}
              size="sm"
              variant="secondary"
              aria-label={previewLabel}
              onClick={() => changePostForm(forum.id, { isPreviewing: !isPreviewing })}
            />
          </Tooltip>
        )}

        <SubmitPostButton forum={forum} />
      </div>
    </div>
  );
};
