import { getMessageLimit, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChannelTextArea, type ChannelTextAreaHandle } from 'discord-mana';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { useFocusOnType } from '@/features/composer/hooks/useFocusOnType';
import { explainTooLong } from '@/features/composer/lib/checkMessage';
import { EDIT_INPUT } from '@/features/composer/lib/inputType';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import styles from './EditInput.module.css';

interface EditInputProps {
  channel: Channel;
  initialText: string;
  onCancel: () => void;

  /** Gets the text without spaces around it. False keeps what was typed. */
  onSave: (content: string) => Promise<boolean>;
}

interface ShortcutsProps {
  onCancel: () => void;
  onSave: () => void;
}

const Shortcuts = ({ onCancel, onSave }: ShortcutsProps) => intl.format(t.EDIT_TEXTAREA_HELP, { onCancel, onSave });

/** The input in place of a message's text, with the keys to save and cancel below it. */
export const EditInput = ({ channel, initialText, onCancel, onSave }: EditInputProps) => {
  const editorRef = useRef<ChannelTextAreaHandle>(null);
  const [text, setText] = useState(initialText);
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

    return onSave(content);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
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
        <Shortcuts onCancel={onCancel} onSave={() => editorRef.current?.submit()} />
      </div>
    </div>
  );
};
