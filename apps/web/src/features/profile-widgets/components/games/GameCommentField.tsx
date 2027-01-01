import { MAX_WIDGET_COMMENT_LENGTH } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { EditableText, Text } from 'discord-mana';
import styles from './GameCommentField.module.css';

interface GameCommentFieldProps {
  comment: string;
  onChange: (comment: string | null) => void;
}

/** Why a game is the user's favorite. They can write it right on the card. */
export const GameCommentField = ({ comment, onChange }: GameCommentFieldProps) => {
  const placeholder = intl.string(t.WIDGETS_FAVORITE_GAME_COMMENT_PLACEHOLDER);
  const isEmpty = comment.trim() === '';

  return (
    <EditableText
      value={comment}
      label={intl.string(t.WIDGETS_COMMENT_FIELD_LABEL)}
      hideLabel
      placeholder={placeholder}
      maxLength={MAX_WIDGET_COMMENT_LENGTH}
      multiline
      autoComplete="off"
      defaultDirty
      scrollIntoViewOnFocus
      paddingBlock="md"
      onCommit={(value) => onChange(value.trim() || null)}
      preview={
        <Text
          variant="body-sm/normal"
          color="text-muted"
          className={clsx(styles.comment, isEmpty && styles.placeholder)}
        >
          {isEmpty ? placeholder : comment}
        </Text>
      }
    />
  );
};
