import { useEffect, useEffectEvent, useLayoutEffect, useRef, type ReactNode } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { EmojiIntention, TextInput } from 'discord-mana';
import { getChannelTypeIcon } from '@/shared/components/ChannelIcon';
import { EmojiButton } from '@/shared/components/EmojiButton';
import { formatChannelName } from '@/shared/lib/channels';
import styles from './ChannelNameField.module.css';

export const MAX_CHANNEL_NAME_LENGTH = 100;

const PLACEHOLDERS: Partial<Record<ChannelType, string>> = {
  [ChannelType.GuildCategory]: 'New Category',
  [ChannelType.GuildForum]: 'forum-discussion',
};

interface ChannelNameFieldProps {
  type: ChannelType;
  value: string;
  onChange: (name: string) => void;
  isPrivate?: boolean;
  helperText?: ReactNode;
  error?: string;
  autoFocus?: boolean;

  /** Leaves out the button that adds an emoji to the name. */
  hideEmojiButton?: boolean;
}

/** The name of a channel or category. Turns it into something Discord allows while it's typed. */
export const ChannelNameField = ({
  type,
  value,
  onChange,
  isPrivate,
  helperText,
  error,
  autoFocus = true,
  hideEmojiButton,
}: ChannelNameFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const caretRef = useRef<number>(null);
  const isCategory = type === ChannelType.GuildCategory;

  useLayoutEffect(() => {
    if (caretRef.current !== null) {
      inputRef.current?.setSelectionRange(caretRef.current, caretRef.current);
      caretRef.current = null;
    }
  }, [value]);

  // Selected, so that the name of a duplicated channel is easy to replace.
  const focusName = useEffectEvent(() => {
    if (autoFocus) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  });

  useEffect(() => focusName(), []);

  /** `caret` is where the caret is in what was typed. It moves when characters before it are taken out. */
  const change = (typed: string, caret: number) => {
    caretRef.current = formatChannelName(type, typed.slice(0, caret)).length;
    onChange(formatChannelName(type, typed).slice(0, MAX_CHANNEL_NAME_LENGTH));
  };

  const insertEmoji = (emoji: string) => {
    const start = inputRef.current?.selectionStart ?? value.length;
    const end = inputRef.current?.selectionEnd ?? value.length;

    change(value.slice(0, start) + emoji + value.slice(end), start + emoji.length);
    inputRef.current?.focus();
  };

  return (
    <TextInput
      label={isCategory ? 'Category Name' : 'Channel Name'}
      helperText={helperText}
      error={error}
      placeholder={PLACEHOLDERS[type] ?? 'new-channel'}
      inputRef={inputRef}
      maxLength={MAX_CHANNEL_NAME_LENGTH}
      value={value}
      onChange={(typed) => change(typed, inputRef.current?.selectionStart ?? typed.length)}
      leading={isCategory ? undefined : getChannelTypeIcon(type, { isPrivate })}
      trailing={
        hideEmojiButton
          ? undefined
          : {
              button: (
                <EmojiButton
                  className={styles.emojiButton}
                  pickerIntention={EmojiIntention.NO_CUSTOM_EMOJI}
                  showOnlyUnicode
                  onSelect={({ name }) => insertEmoji(name)}
                />
              ),
            }
      }
    />
  );
};
