import { getMessageLimit, type Channel } from '@discord-react/core';
import { ChannelTextArea, type ChannelTextAreaHandle } from 'discord-mana';
import { useRef, type KeyboardEvent } from 'react';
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
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import styles from './MessageInput.module.css';
import { ReplyBar } from './ReplyBar';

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
  const limit = getMessageLimit(useCurrentUser());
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

    // The counter under the input says how much is too much.
    if (content.length > limit) {
      return false;
    }

    if (!isImmune && getCooldownEnd(channel) > Date.now()) {
      onTooEarly();

      return false;
    }

    client.messages.send(id, { content, reply: reply ?? undefined });
    client.channels.stopTyping(id);
    recordSentEmojis(content);
    stopReply(id);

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
      onChange={onChange}
      onSubmit={onSubmit}
      onKeyDown={onKeyDown}
    />
  );
};
