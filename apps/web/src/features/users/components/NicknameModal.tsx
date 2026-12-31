import { useRef, useState } from 'react';
import { Card, CardTypes, Stack, Text, TextButton, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { changeNickname } from '@/features/users/lib/actions';
import { getDisplayName, type Person } from '@/shared/lib/userNames';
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
  const [nickname, setNickname] = useState(user.nick ?? '');

  const save = () => {
    if (nickname !== (user.nick ?? '')) {
      return changeNickname(guildId, user.id, nickname);
    }
  };

  const reset = () => {
    setNickname('');
    inputRef.current?.focus();
  };

  return (
    <FormModal {...props} title="Change Nickname" submitText="Save" canSubmit={canChange} onSubmit={save}>
      <Stack gap={16}>
        {canChange && !isMe && (
          <Card type={CardTypes.WARNING} className={styles.warning}>
            <Text variant="body-md/normal">
              Nicknames are visible to everyone on this server. Do not change them unless you are enforcing a naming
              system or clearing a bad nickname.
            </Text>
          </Card>
        )}

        <Stack gap={8}>
          <TextInput
            autoFocus
            fullWidth
            label={canChange ? 'Nickname' : 'Nickname (Disabled)'}
            disabled={!canChange}
            inputRef={inputRef}
            maxLength={MAX_LENGTH}
            spellCheck={false}
            placeholder={getDisplayName({ ...user, nick: null })}
            value={nickname}
            onChange={setNickname}
          />

          {canChange && user.nick && <TextButton text="Reset Nickname" textVariant="body-sm/normal" onClick={reset} />}
        </Stack>
      </Stack>
    </FormModal>
  );
};
