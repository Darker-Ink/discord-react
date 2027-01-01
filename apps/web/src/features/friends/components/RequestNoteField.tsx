import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { FocusRing, Text } from 'discord-mana';
import styles from './RequestNoteField.module.css';

interface RequestNoteFieldProps {
  value: string;
  onChange: (value: string) => void;
}

/** A few words for the other person. It's one line, whatever its height. */
export const RequestNoteField = ({ value, onChange }: RequestNoteFieldProps) => {
  const left = MaxLength.FriendRequestNote - value.length;

  return (
    <div className={styles.field}>
      <FocusRing>
        <textarea
          className={styles.input}
          placeholder={intl.string(t.ADD_FRIEND_MESSAGE_LABEL)}
          maxLength={MaxLength.FriendRequestNote}
          autoCorrect="off"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
            }
          }}
        />
      </FocusRing>

      <Text
        className={styles.count}
        variant="body-sm/normal"
        color={left <= 0 ? 'text-feedback-critical' : 'text-subtle'}
      >
        {left}
      </Text>
    </div>
  );
};
