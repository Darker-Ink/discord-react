import { useState } from 'react';
import { Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { useUsernameCheck } from '@/features/account/hooks/useUsernameCheck';
import { updateAccount } from '@/features/account/lib/actions';
import type { AccountUser } from '@/features/account/lib/types';
import { MAX_USERNAME_LENGTH, USERNAME_HINT } from '@/features/account/lib/username';
import { AccountFormModal } from './form/AccountFormModal';
import { PasswordField } from './form/PasswordField';

export interface ChangeUsernameModalProps extends ModalRenderProps {
  user: AccountUser;
}

export const ChangeUsernameModal = ({ user, ...props }: ChangeUsernameModalProps) => {
  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState('');

  const status = useUsernameCheck(username, user.username);
  const form = useFormSubmit(() => updateAccount({ username, password }), props.onClose);

  const canSubmit = username !== '' && password !== '' && status?.isAvailable !== false;

  return (
    <AccountFormModal
      {...props}
      form={form}
      title="Change your username"
      subtitle="Enter a new username and your existing password."
      submitText="Done"
      canSubmit={canSubmit}
    >
      <Stack gap={16}>
        <TextInput
          label="Username"
          name="username"
          autoComplete="username"
          autoFocus
          maxLength={MAX_USERNAME_LENGTH}
          value={username}
          helperText={USERNAME_HINT}
          successMessage={status?.isAvailable ? status.message : undefined}
          error={form.fieldErrors.username ?? (status?.isAvailable === false ? status.message : undefined)}
          onChange={setUsername}
        />

        <PasswordField
          label="Current Password"
          value={password}
          error={form.fieldErrors.password}
          onChange={setPassword}
        />
      </Stack>
    </AccountFormModal>
  );
};
