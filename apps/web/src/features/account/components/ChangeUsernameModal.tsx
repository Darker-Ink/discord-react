import { MaxLength } from '@discord/core';
import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import { Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { useEnterFocus } from '@/features/account/hooks/useEnterFocus';
import { useUsernameCheck } from '@/features/account/hooks/useUsernameCheck';
import type { AccountUser } from '@/features/account/lib/types';
import { client } from '@/shared/lib/client';
import { PasswordField } from './PasswordField';

export interface ChangeUsernameModalProps extends ModalRenderProps {
  user: AccountUser;
}

export const ChangeUsernameModal = ({ user, ...props }: ChangeUsernameModalProps) => {
  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState('');

  const usernameRef = useEnterFocus(props.transitionState);
  const status = useUsernameCheck(username, user.username);

  const { submit, isPending, fieldErrors } = useFormSubmit(
    () => client.account.updateAccount({ username, password }),
    props.onClose,
  );

  return (
    <FormModalFrame
      {...props}
      form={{ submit, isPending }}
      title={intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_USERNAME_TITLE_DESKTOP)}
      subtitle={intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_USERNAME_PROMPT_DESKTOP)}
      submitText={intl.string(t.DONE)}
    >
      <Stack gap={16}>
        <TextInput
          label={intl.string(t.FORM_LABEL_USERNAME)}
          name="username"
          autoComplete="username"
          inputRef={usernameRef}
          maxLength={MaxLength.Username}
          value={username}
          helperText={intl.string(t.POMELO_EXISTING_FLOW_ERROR_INVALID)}
          successMessage={status?.isAvailable ? status.message : undefined}
          error={status?.isAvailable === false ? status.message : fieldErrors.username}
          onChange={setUsername}
        />

        <PasswordField
          label={intl.string(t.USER_SETTINGS_LABEL_CURRENT_PASSWORD)}
          value={password}
          error={fieldErrors.password}
          onChange={setPassword}
        />
      </Stack>
    </FormModalFrame>
  );
};
