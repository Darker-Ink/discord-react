import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useRef, useState } from 'react';
import { Stack, TextButton, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { changeFriendNickname } from '@/features/users/lib/actions';
import { getDisplayName, type Person } from '@/shared/lib/names';

/** Nothing says when it didn't work. The modal only stays open. */
const ignoreError = () => undefined;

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
      title={intl.string(user.nick ? t.CHANGE_FRIEND_NICKNAME : t.ADD_FRIEND_NICKNAME)}
      subtitle={intl.string(t.FRIEND_NICKNAME_DESCRIPTION)}
      submitText={intl.string(t.SAVE)}
      focusesSubmit
      disablesWhilePending
      onSubmit={() => changeFriendNickname(user.id, nickname)}
      onError={ignoreError}
    >
      <Stack gap={8}>
        <TextInput
          label={intl.string(t.FRIEND_NICKNAME)}
          inputRef={inputRef}
          maxLength={MaxLength.Nickname}
          placeholder={getDisplayName({ ...user, nick: null })}
          value={nickname ?? ''}
          onChange={setNickname}
        />

        <TextButton text={intl.string(t.RESET_FRIEND_NICKNAME)} textVariant="body-sm/medium" onClick={reset} />
      </Stack>
    </FormModal>
  );
};
