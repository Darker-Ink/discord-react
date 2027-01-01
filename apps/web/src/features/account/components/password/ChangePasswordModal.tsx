import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import { Stack, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit, FormError } from '@/features/modals';
import { useEnterFocus } from '@/features/account/hooks/useEnterFocus';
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

  const passwordRef = useEnterFocus(props.transitionState);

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

  const { submit, isPending, fieldErrors } = useFormSubmit(save, props.onClose);

  return (
    <FormModalFrame
      {...props}
      form={{ submit, isPending }}
      title={intl.string(t.UPDATE_PASSWORD)}
      subtitle={intl.string(
        isRequired ? t.FORCE_PASSWORD_UPDATE_DESCRIPTION : t.USER_SETTINGS_ACCOUNT_CHANGE_PASSWORD_PROMPT_DESKTOP,
      )}
      submitText={intl.string(t.DONE)}
    >
      <Stack gap={20}>
        <PasswordField
          label={intl.string(t.FORM_LABEL_CURRENT_PASSWORD)}
          required
          inputRef={passwordRef}
          value={password}
          error={fieldErrors.password}
          onChange={setPassword}
        />

        <PasswordField
          label={intl.string(t.FORM_LABEL_NEW_PASSWORD)}
          required
          autoComplete="new-password"
          value={newPassword}
          error={fieldErrors.new_password}
          onChange={setNewPassword}
        />

        <PasswordField
          label={intl.string(t.FORM_LABEL_CONFIRM_NEW_PASSWORD)}
          required
          autoComplete="new-password"
          value={repeatedPassword}
          error={fieldErrors.repeated_password}
          onChange={setRepeatedPassword}
        />
      </Stack>
    </FormModalFrame>
  );
};
