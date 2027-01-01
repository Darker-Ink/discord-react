import { useState } from 'react';
import { Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { useUsernameCheck } from '@/features/account/hooks/useUsernameCheck';
import type { AccountUser } from '@/features/account/lib/types';
import { MAX_USERNAME_LENGTH, USERNAME_HINT } from '@/features/account/lib/username';
import { client } from '@/shared/lib/client';
import { PasswordField } from './PasswordField';

export interface ChangeUsernameModalProps extends ModalRenderProps {
  user: AccountUser;
}

export const ChangeUsernameModal = ({ user, ...props }: ChangeUsernameModalProps) => {
  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState('');

  const status = useUsernameCheck(username, user.username);
  const form = useFormSubmit(() => client.account.updateAccount({ username, password }), props.onClose);

  return (
    <FormModalFrame
      {...props}
      form={form}
      title="Change your username"
      subtitle="Enter a new username and your existing password."
      submitText="Done"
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
          error={status?.isAvailable === false ? status.message : form.fieldErrors.username}
          onChange={setUsername}
        />

        <PasswordField
          label="Current Password"
          value={password}
          error={form.fieldErrors.password}
          onChange={setPassword}
        />
      </Stack>
    </FormModalFrame>
  );
};
