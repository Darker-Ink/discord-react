import { useState } from 'react';
import { intl, t } from '@discord-react/intl';
import { Stack, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit, FormError } from '@/features/modals';
import { PasswordField } from '@/features/account/components/PasswordField';
import { client } from '@/shared/lib/client';

export interface ChangePasswordModalProps extends ModalRenderProps {
  /** Discord asks for a new password because the old one is too weak. */
  isRequired?: boolean;
}

export const ChangePasswordModal = ({ isRequired = false, ...props }: ChangePasswordModalProps) => {
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatedPassword, setRepeatedPassword] = useState('');

  const save = () => {
    const problems = {
      new_password: newPassword === '' ? intl.string(t.PASSWORD_REQUIREMENTS_EMPTY) : undefined,
      repeated_password: newPassword === repeatedPassword ? undefined : intl.string(t.FORM_LABEL_NEW_PASSWORD_MISMATCH),
    };

    const [firstProblem] = Object.values(problems).filter(Boolean);

    if (firstProblem) {
      throw new FormError(firstProblem, problems);
    }

    return client.account.updateAccount({ password, new_password: newPassword });
  };

  const form = useFormSubmit(save, props.onClose);

  return (
    <FormModalFrame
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
    </FormModalFrame>
  );
};
