import { getMessageLimit, Permissions, type Channel, type OutgoingFile, type Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChannelTextArea, type ChannelTextAreaHandle } from 'discord-mana';
import { useEffect, type RefObject } from 'react';
import { useAttachedSticker } from '@/features/composer/hooks/useAttachedSticker';
import { useDraft } from '@/features/composer/hooks/useDraft';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { useExpressionPickers } from '@/features/composer/hooks/useExpressionPickers';
import { useHasUploads } from '@/features/composer/hooks/useUploads';
import { explainTooLong } from '@/features/composer/lib/checkMessage';
import { removeSticker } from '@/features/composer/lib/composerStore';
import { THREAD_INPUT } from '@/features/composer/lib/inputType';
import { recordSentEmojis } from '@/features/composer/lib/recordSentEmojis';
import { addUploads, getOutgoingFiles, getThreadUploadsId } from '@/features/composer/lib/uploads';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { startTyping } from '@/shared/lib/startTyping';
import { AttachedSticker } from './AttachedSticker';
import styles from './StarterInput.module.css';
import { Uploads } from './Uploads';

export interface StarterMessage {
  content: string;
  files?: OutgoingFile[];
  stickers?: Sticker[];
}

interface StarterInputProps {
  /** The one that the thread is going to be in. */
  channel: Channel;

  hasError: boolean;
  inputRef: RefObject<ChannelTextAreaHandle | null>;

  /** Gives back whether the thread was made. */
  onSubmit: (message: StarterMessage) => Promise<boolean>;
}

/** For the first message of a new thread. */
export const StarterInput = ({ channel, hasError, inputRef, onSubmit }: StarterInputProps) => {
  const { id } = channel;
  const uploadsId = getThreadUploadsId(id);
  const [draft, setDraft] = useDraft(id, 'thread');
  const limit = getMessageLimit(useCurrentUser());
  const { can } = usePermissions(id);
  const canUpload = can(Permissions.AttachFiles);
  const emojiPicker = useEmojiPicker(channel);
  const sticker = useAttachedSticker(uploadsId);
  const hasFiles = useHasUploads(uploadsId);

  const pickers = useExpressionPickers({
    channel,
    editorRef: inputRef,
    listId: uploadsId,
    text: draft,
    hasAttachments: hasFiles || sticker !== undefined,
    onSend: ({ content, sticker: only }) => void onSubmit({ content, stickers: only && [only] }),
  });

  useEffect(() => () => void client.channels.stopTyping(id), [id]);

  const change = (text: string) => {
    if (text === '') {
      client.channels.stopTyping(id);
    } else if (text !== draft) {
      startTyping(id);
    }

    setDraft(text);
  };

  const submit = async (text: string) => {
    const content = text.trim();

    if (content.length > limit) {
      explainTooLong({ channelId: uploadsId, content, maxLength: limit, onUploaded: () => setDraft('') });

      return false;
    }

    const isMade = await onSubmit({ content, files: getOutgoingFiles(uploadsId), stickers: sticker && [sticker] });

    if (isMade) {
      recordSentEmojis(content);
      client.uploads.take(uploadsId);
      removeSticker(uploadsId);
    }

    return isMade ? true : { shouldClear: false, shouldRefocus: true };
  };

  return (
    <ChannelTextArea
      ref={inputRef}
      className={styles.input}
      innerClassName={clsx(styles.field, hasError && styles.invalid)}
      type={THREAD_INPUT}
      guildId={channel.guild_id}
      channelId={id}
      value={draft}
      placeholder={intl.string(t.FORM_THREAD_STARTER_MESSAGE_PLACEHOLDER)}
      maxCharacterCount={limit}
      resolvers={useEditorResolvers(channel, emojiPicker.guilds)}
      emojiPickerProps={emojiPicker}
      {...pickers}
      attachments={
        <>
          <Uploads channelId={uploadsId} />
          <AttachedSticker listId={uploadsId} />
        </>
      }
      onPaste={({ clipboardData }) => {
        const files = [...clipboardData.files];

        if (files.length > 0 && canUpload) {
          addUploads(uploadsId, files);
        }

        return files.length > 0;
      }}
      onChange={change}
      onSubmit={submit}
    />
  );
};
