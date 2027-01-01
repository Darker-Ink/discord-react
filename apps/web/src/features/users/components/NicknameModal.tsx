import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useRef, useState } from 'react';
import { Card, CardTypes, Text, TextButton, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { changeNickname } from '@/features/users/lib/actions';
import { getDisplayName, type Person } from '@/shared/lib/names';
import styles from './NicknameModal.module.css';

interface NicknameModalProps extends ModalRenderProps {
  guildId: string;

  /** With the nickname they have now. */
  user: Person;

  isMe: boolean;
  canChange: boolean;
}

export const NicknameModal = ({ guildId, user, isMe, canChange, ...props }: NicknameModalProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const current = user.nick ?? '';
  const [nickname, setNickname] = useState(current);

  const form = useFormSubmit(
    async () => {
      if (nickname !== current) {
        await changeNickname(guildId, isMe ? '@me' : user.id, nickname);
      }
    },
    props.onClose,
    ['nick', 'username'],
  );

  const error = form.fieldErrors.nick ?? form.fieldErrors.username;

  const reset = () => {
    setNickname('');
    inputRef.current?.focus();
  };

  return (
    <FormModalFrame
      {...props}
      disablesWhilePending
      focusesSubmit
      // Only says what's wrong with the nickname itself.
      form={{ ...form, error: undefined }}
      title={intl.string(t.CHANGE_NICKNAME)}
      submitText={intl.string(t.SAVE)}
    >
      {canChange && !isMe && (
        <Card type={CardTypes.WARNING} className={styles.warning}>
          <Text variant="body-md/normal">{intl.string(t.CHANGE_NICKNAME_WARNING)}</Text>
        </Card>
      )}

      <TextInput
        label={intl.string(canChange ? t.NICKNAME : t.CHANGE_NICKNAME_LABEL_DISABLED)}
        disabled={!canChange}
        inputRef={inputRef}
        maxLength={MaxLength.Nickname}
        spellCheck={false}
        placeholder={getDisplayName({ ...user, nick: null })}
        value={nickname}
        onChange={setNickname}
      />

      {error && (
        <Text variant="body-xs/normal" color="text-feedback-critical" aria-live="assertive" className={styles.below}>
          {error}
        </Text>
      )}

      {canChange && user.nick && (
        <div className={styles.below}>
          <TextButton text={intl.string(t.RESET_NICKNAME)} textVariant="body-sm/normal" onClick={reset} />
        </div>
      )}
    </FormModalFrame>
  );
};
