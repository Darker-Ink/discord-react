import { getMessageLimit, type Channel } from '@discord-react/core';
import { ChannelTextArea, MessageUploads, type ChannelTextAreaHandle, type CommandOptionUpload } from 'discord-mana';
import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { useStore } from 'zustand';
import { useCanUpload } from '@/features/composer/hooks/useCanUpload';
import { useComposerFocus } from '@/features/composer/hooks/useComposerFocus';
import { useDraft } from '@/features/composer/hooks/useDraft';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { usePendingReply } from '@/features/composer/hooks/usePendingReply';
import { useIsSlowModeImmune } from '@/features/composer/hooks/useSlowMode';
import { stopReply } from '@/features/composer/lib/composerStore';
import { editLastMessage } from '@/features/composer/lib/editLastMessage';
import { getPlaceholder } from '@/features/composer/lib/getPlaceholder';
import { MESSAGE_INPUT } from '@/features/composer/lib/inputType';
import { getCooldownEnd } from '@/features/composer/lib/lastSent';
import { recordSentEmojis } from '@/features/composer/lib/recordSentEmojis';
import {
  addUploads,
  clearUploads,
  modifyUpload,
  removeUpload,
  toOutgoingFile,
  toggleSpoiler,
  uploadStore,
} from '@/features/composer/lib/uploads';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { AttachMenu } from './AttachMenu';
import styles from './MessageInput.module.css';
import { ReplyBar } from './ReplyBar';

const NO_UPLOADS: CommandOptionUpload[] = [];

interface MessageInputProps {
  channel: Channel;
  isDisabled: boolean;

  /** The user tried to send something while slow mode doesn't allow it. */
  onTooEarly: () => void;
}

export const MessageInput = ({ channel, isDisabled, onTooEarly }: MessageInputProps) => {
  const { id } = channel;
  const editorRef = useRef<ChannelTextAreaHandle>(null);
  const [draft, setDraft] = useDraft(id);
  const reply = usePendingReply(id);
  const uploads = useStore(uploadStore, (state) => state[id]) ?? NO_UPLOADS;
  const limit = getMessageLimit(useCurrentUser());
  const canUpload = useCanUpload(channel);
  const isImmune = useIsSlowModeImmune(id);
  const emojiPicker = useEmojiPicker(channel);
  const resolvers = useEditorResolvers(channel, emojiPicker.guilds);
  const placeholder = getPlaceholder(channel, useChannelName(channel));

  useComposerFocus(id, editorRef);

  const onChange = (text: string) => {
    if (text !== '' && text !== draft) {
      void client.channels.startTyping(id);
    }

    setDraft(text);
  };

  const onSubmit = (text: string) => {
    const content = text.trim();

    if (content === '' && uploads.length === 0) {
      return false;
    }

    // The counter under the input says how much is too much.
    if (content.length > limit) {
      return false;
    }

    if (!isImmune && getCooldownEnd(channel) > Date.now()) {
      onTooEarly();

      return false;
    }

    client.messages.send(id, { content, reply: reply ?? undefined, files: uploads.map(toOutgoingFile) });
    client.channels.stopTyping(id);
    recordSentEmojis(content);
    stopReply(id);
    clearUploads(id);

    return true;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && reply) {
      event.preventDefault();
      stopReply(id);
    }

    if (event.key === 'ArrowUp' && draft === '' && editLastMessage(id)) {
      event.preventDefault();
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
    <ChannelTextArea
      ref={editorRef}
      className={styles.input}
      type={MESSAGE_INPUT}
      guildId={channel.guild_id}
      channelId={id}
      value={draft}
      placeholder={placeholder}
      disabled={isDisabled}
      maxCharacterCount={limit}
      resolvers={resolvers}
      emojiPickerProps={emojiPicker}
      attachedBar={reply && <ReplyBar channel={channel} {...reply} />}
      attachments={
        <MessageUploads
          uploads={uploads}
          onToggleSpoiler={(uploadId) => toggleSpoiler(id, uploadId)}
          onModify={(uploadId) => modifyUpload(id, uploadId)}
          onRemove={(uploadId) => removeUpload(id, uploadId)}
          onClear={() => clearUploads(id)}
        />
      }
      renderAttachButton={(className) => <AttachMenu channel={channel} isDisabled={isDisabled} className={className} />}
      onPaste={onPaste}
      onChange={onChange}
      onSubmit={onSubmit}
      onKeyDown={onKeyDown}
    />
  );
};
