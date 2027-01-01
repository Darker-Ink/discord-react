import { useRef, useState } from 'react';
import { Card, CardTypes, Text, TextButton, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { changeNickname } from '@/features/users/lib/actions';
import { getDisplayName, type Person } from '@/shared/lib/names';
import styles from './NicknameModal.module.css';

const MAX_LENGTH = 32;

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
        await changeNickname(guildId, user.id, nickname);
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
    <FormModalFrame {...props} disablesWhilePending form={form} title="Change Nickname" submitText="Save">
      {canChange && !isMe && (
        <Card type={CardTypes.WARNING} className={styles.warning}>
          <Text variant="body-md/normal">
            Nicknames are visible to everyone on this server. Do not change them unless you are enforcing a naming
            system or clearing a bad nickname.
          </Text>
        </Card>
      )}

      <TextInput
        autoFocus
        label={canChange ? 'Nickname' : 'Nickname (Disabled)'}
        disabled={!canChange}
        inputRef={inputRef}
        maxLength={MAX_LENGTH}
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
          <TextButton text="Reset Nickname" textVariant="body-sm/normal" onClick={reset} />
        </div>
      )}
    </FormModalFrame>
  );
};
