import { APIError, ErrorCode, getMessageLimit, MessageFlags, type Channel, type Message } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { AccessibilityAnnouncer, ChannelTextArea, type ChannelTextAreaHandle } from 'discord-mana';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { useFocusOnType } from '@/features/composer/hooks/useFocusOnType';
import { explainTooLong } from '@/features/composer/lib/checkMessage';
import { stopEditing } from '@/features/composer/lib/composerStore';
import { EDIT_INPUT } from '@/features/composer/lib/inputType';
import { openDeleteMessage, openEditPublished } from '@/features/message-modals';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

import styles from './MessageEditorInput.module.css';

interface MessageEditorInputProps {
  channel: Channel;
  message: Message;
}

interface ShortcutsProps {
  onCancel: () => void;
  onSave: () => void;
}

const Shortcuts = ({ onCancel, onSave }: ShortcutsProps) => intl.format(t.EDIT_TEXTAREA_HELP, { onCancel, onSave });

const isBlocked = (error: unknown) => error instanceof APIError && error.code === ErrorCode.AutomodMessageBlocked;

/** Whether something is left when the text is gone. */
const hasMoreThanText = ({ attachments, sticker_items: stickers = [], components = [] }: Message) => {
  return attachments.length + stickers.length + components.length > 0;
};

export const MessageEditorInput = ({ channel, message }: MessageEditorInputProps) => {
  const editorRef = useRef<ChannelTextAreaHandle>(null);
  const [text, setText] = useState(message.content);
  const limit = getMessageLimit(useCurrentUser());
  const emojiPicker = useEmojiPicker(channel);
  const resolvers = useEditorResolvers(channel, emojiPicker.guilds);

  useFocusOnType(editorRef);

  const save = async (value: string) => {
    const content = value.trim();

    if (content.length > limit) {
      explainTooLong({ channelId: channel.id, content, maxLength: limit, onUploaded: () => undefined });

      return false;
    }

    if (content === '' && !hasMoreThanText(message)) {
      void openDeleteMessage(message, { showShiftTip: false });

      return false;
    }

    if (content === message.content) {
      stopEditing();

      return true;
    }

    if (message.flags && message.flags & MessageFlags.Crossposted) {
      void openEditPublished(message, content);
      stopEditing();

      return true;
    }

    // The new text is lost when it fails. Discord does it like this, and only tells screen readers.
    try {
      await client.messages.edit(message, content);
      AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_MESSAGE_EDITED));
    } catch (error) {
      AccessibilityAnnouncer.announce(
        intl.string(
          isBlocked(error)
            ? t.A11Y_ANNOUNCEMENT_MESSAGE_EDITED_AUTOMOD_BLOCKED
            : t.A11Y_ANNOUNCEMENT_MESSAGE_EDITED_FAILED,
        ),
      );
    }

    stopEditing();

    return true;
  };

  const submit = () => editorRef.current?.submit();

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      stopEditing();
    }
  };

  return (
    <div className={styles.editor}>
      <ChannelTextArea
        ref={editorRef}
        type={EDIT_INPUT}
        guildId={channel.guild_id}
        channelId={channel.id}
        value={text}
        maxCharacterCount={limit}
        resolvers={resolvers}
        emojiPickerProps={emojiPicker}
        onChange={setText}
        onSubmit={save}
        onKeyDown={onKeyDown}
      />

      <div className={styles.operations}>
        <Shortcuts onCancel={stopEditing} onSave={submit} />
      </div>
    </div>
  );
};
