import { getErrorMessage, getMessageLimit, type Channel, type Message } from '@discord-react/core';
import { ChannelTextArea, Text, type ChannelTextAreaHandle } from 'discord-mana';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { useFocusOnType } from '@/features/composer/hooks/useFocusOnType';
import { stopEditing } from '@/features/composer/lib/composerStore';
import { EDIT_INPUT } from '@/features/composer/lib/inputType';
import { openDeleteMessage } from '@/features/message-modals';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

import styles from './MessageEditorInput.module.css';

interface MessageEditorInputProps {
  channel: Channel;
  message: Message;
}

const Operation = ({ name, onClick }: { name: string; onClick: () => void }) => (
  <button type="button" className={styles.operation} onClick={onClick}>
    {name}
  </button>
);

/** Whether something is left when the text is gone. */
const hasMoreThanText = ({ attachments, sticker_items: stickers = [], components = [] }: Message) => {
  return attachments.length + stickers.length + components.length > 0;
};

export const MessageEditorInput = ({ channel, message }: MessageEditorInputProps) => {
  const editorRef = useRef<ChannelTextAreaHandle>(null);
  const [text, setText] = useState(message.content);
  const [error, setError] = useState<string>();
  const limit = getMessageLimit(useCurrentUser());
  const emojiPicker = useEmojiPicker(channel);
  const resolvers = useEditorResolvers(channel, emojiPicker.guilds);

  useFocusOnType(editorRef);

  const save = async (value: string) => {
    const content = value.trim();

    if (content.length > limit) {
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

    try {
      await client.messages.edit(message, content);
      stopEditing();

      return true;
    } catch (reason) {
      setError(getErrorMessage(reason));

      return false;
    }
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
        placeholder="Edit Message"
        maxCharacterCount={limit}
        resolvers={resolvers}
        emojiPickerProps={emojiPicker}
        onChange={setText}
        onSubmit={save}
        onKeyDown={onKeyDown}
      />

      <div className={styles.operations}>
        escape to <Operation name="cancel" onClick={stopEditing} /> • enter to{' '}
        <Operation name="save" onClick={submit} />
      </div>

      {error && (
        <Text role="alert" variant="body-sm/normal" color="text-feedback-critical">
          {error}
        </Text>
      )}
    </div>
  );
};
