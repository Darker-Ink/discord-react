import { useRef, useState } from 'react';
import { Stack, TextButton, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { changeFriendNickname } from '@/features/users/lib/actions';
import { getDisplayName, type Person } from '@/shared/lib/names';

const MAX_LENGTH = 32;

interface FriendNicknameModalProps extends ModalRenderProps {
  /** With the nickname you gave them, if there is one. */
  user: Person;
}

export const FriendNicknameModal = ({ user, ...props }: FriendNicknameModalProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [nickname, setNickname] = useState(user.nick ?? null);

  const reset = () => {
    setNickname(null);
    inputRef.current?.focus();
  };

  return (
    <FormModal
      {...props}
      title={user.nick ? 'Change Friend Nickname' : 'Add Friend Nickname'}
      subtitle="Find a friend faster with a personal nickname. It will only be visible to you in your direct messages."
      submitText="Save"
      disablesWhilePending
      onSubmit={() => changeFriendNickname(user.id, nickname)}
    >
      <Stack gap={8}>
        <TextInput
          autoFocus
          label="Friend Nickname"
          inputRef={inputRef}
          maxLength={MAX_LENGTH}
          placeholder={getDisplayName({ ...user, nick: null })}
          value={nickname ?? ''}
          onChange={setNickname}
        />

        <TextButton text="Reset Friend Nickname" textVariant="body-sm/medium" onClick={reset} />
      </Stack>
    </FormModal>
  );
};
