import { useState } from 'react';
import { Stack, type ModalRenderProps } from 'discord-mana';
import { AccountFormModal } from '@/features/account/components/form/AccountFormModal';
import { PasswordField } from '@/features/account/components/form/PasswordField';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { updateAccount } from '@/features/account/lib/actions';
import { FormError } from '@/features/account/lib/FormError';

export interface ChangePasswordModalProps extends ModalRenderProps {
  /** Discord asks for a new password because the old one is too weak. */
  isRequired?: boolean;
}

export const ChangePasswordModal = ({ isRequired = false, ...props }: ChangePasswordModalProps) => {
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatedPassword, setRepeatedPassword] = useState('');

  const save = () => {
    if (newPassword === '') {
      const message = 'Your new password cannot be empty.';

      throw new FormError(message, { new_password: message });
    }

    if (newPassword !== repeatedPassword) {
      const message = 'Passwords do not match!';

      throw new FormError(message, { repeated_password: message });
    }

    return updateAccount({ password, new_password: newPassword });
  };

  const form = useFormSubmit(save, props.onClose);

  return (
    <AccountFormModal
      {...props}
      form={form}
      title="Update your password"
      subtitle={
        isRequired
          ? 'Discord has new password requirements. Please update your password now.'
          : 'Enter your current password and a new password.'
      }
      submitText="Done"
    >
      <Stack gap={20}>
        <PasswordField
          label="Current Password"
          required
          autoFocus
          value={password}
          error={form.fieldErrors.password}
          onChange={setPassword}
        />

        <PasswordField
          label="New Password"
          required
          autoComplete="new-password"
          value={newPassword}
          error={form.fieldErrors.new_password}
          onChange={setNewPassword}
        />

        <PasswordField
          label="Confirm New Password"
          required
          autoComplete="new-password"
          value={repeatedPassword}
          error={form.fieldErrors.repeated_password}
          onChange={setRepeatedPassword}
        />
      </Stack>
    </AccountFormModal>
  );
};
