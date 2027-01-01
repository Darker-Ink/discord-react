import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useEffect, useEffectEvent, type ReactNode } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { TextInput } from 'discord-mana';
import { useChannelNameInput } from '@/features/channels/hooks/useChannelNameInput';
import { getNewChannelIcon } from '@/features/channels/lib/channelTypes';
import { NameEmojiButton } from './NameEmojiButton';

const getPlaceholder = (type: ChannelType) => {
  switch (type) {
    case ChannelType.GuildCategory:
      return intl.string(t.CATEGORY_NAME_PLACEHOLDER);

    case ChannelType.GuildForum:
      return intl.string(t.FORUM_CHANNEL_NAME_PLACEHOLDER);

    default:
      return intl.string(t.CHANNEL_NAME_PLACEHOLDER);
  }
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
  const { inputRef, onType, insertEmoji } = useChannelNameInput({ type, value, onChange });
  const isCategory = type === ChannelType.GuildCategory;

  // Selected, so that the name of a duplicated channel is easy to replace.
  const focusName = useEffectEvent(() => {
    if (autoFocus) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  });

  useEffect(() => focusName(), []);

  return (
    <TextInput
      label={intl.string(isCategory ? t.CATEGORY_NAME : t.FORM_LABEL_CHANNEL_NAME)}
      helperText={helperText}
      error={error}
      placeholder={getPlaceholder(type)}
      inputRef={inputRef}
      maxLength={MaxLength.ChannelName}
      value={value}
      onChange={onType}
      leading={isCategory ? undefined : getNewChannelIcon(type, isPrivate)}
      trailing={hideEmojiButton ? undefined : { button: <NameEmojiButton onSelect={insertEmoji} /> }}
    />
  );
};
