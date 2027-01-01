import { getMessageLimit, Permissions, type Channel, type OutgoingFile } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { AttachButton, ChannelTextArea, type ChannelTextAreaHandle } from 'discord-mana';
import { useEffect, useRef, type Ref } from 'react';
import { useDraft } from '@/features/composer/hooks/useDraft';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { useUploads } from '@/features/composer/hooks/useUploads';
import { explainTooLong } from '@/features/composer/lib/checkMessage';
import { THREAD_INPUT } from '@/features/composer/lib/inputType';
import { recordSentEmojis } from '@/features/composer/lib/recordSentEmojis';
import { addUploads, clearUploads, getThreadUploadsId, toOutgoingFile } from '@/features/composer/lib/uploads';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import styles from './StarterInput.module.css';
import { Uploads } from './Uploads';

export interface StarterMessage {
  content: string;
  files: OutgoingFile[];
}

interface StarterInputProps {
  /** The one that the thread is going to be in. */
  channel: Channel;

  hasError: boolean;
  inputRef: Ref<ChannelTextAreaHandle>;

  /** Gives back whether the thread was made. */
  onSubmit: (message: StarterMessage) => Promise<boolean>;
}

/** For the first message of a new thread. */
export const StarterInput = ({ channel, hasError, inputRef, onSubmit }: StarterInputProps) => {
  const { id } = channel;
  const uploadsId = getThreadUploadsId(id);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useDraft(id, 'thread');
  const uploads = useUploads(uploadsId);
  const limit = getMessageLimit(useCurrentUser());
  const { can } = usePermissions(id);
  const canUpload = can(Permissions.AttachFiles);
  const emojiPicker = useEmojiPicker(channel);

  useEffect(() => () => void client.channels.stopTyping(id), [id]);

  const change = (text: string) => {
    if (text === '') {
      client.channels.stopTyping(id);
    } else if (text !== draft) {
      void client.channels.startTyping(id);
    }

    setDraft(text);
  };

  const submit = async (text: string) => {
    const content = text.trim();

    if (content.length > limit) {
      explainTooLong({ channelId: uploadsId, content, maxLength: limit, onUploaded: () => setDraft('') });

      return false;
    }

    const isMade = await onSubmit({ content, files: uploads.map(toOutgoingFile) });

    if (isMade) {
      recordSentEmojis(content);
      clearUploads(uploadsId);
    }

    return isMade ? true : { shouldClear: false, shouldRefocus: true };
  };

  return (
    <>
      <Uploads channelId={uploadsId} />

      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        onChange={({ target }) => {
          addUploads(uploadsId, [...(target.files ?? [])]);
          target.value = '';
        }}
      />

      <ChannelTextArea
        ref={inputRef}
        className={styles.input}
        innerClassName={hasError ? styles.invalid : undefined}
        type={THREAD_INPUT}
        guildId={channel.guild_id}
        channelId={id}
        value={draft}
        placeholder={intl.string(t.FORM_THREAD_STARTER_MESSAGE_PLACEHOLDER)}
        maxCharacterCount={limit}
        resolvers={useEditorResolvers(channel, emojiPicker.guilds)}
        emojiPickerProps={emojiPicker}
        renderAttachButton={(className) =>
          canUpload && <AttachButton className={className} onClick={() => fileInputRef.current?.click()} />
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
    </>
  );
};
