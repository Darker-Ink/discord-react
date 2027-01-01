import { useEffect, useRef, useState } from 'react';
import { intl, t } from '@discord/i18n';
import { ModalTransitionState, Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { useUsernameCheck } from '@/features/account/hooks/useUsernameCheck';
import type { AccountUser } from '@/features/account/lib/types';
import { MAX_USERNAME_LENGTH } from '@/features/account/lib/username';
import { client } from '@/shared/lib/client';
import { PasswordField } from './PasswordField';

export interface ChangeUsernameModalProps extends ModalRenderProps {
  user: AccountUser;
}

export const ChangeUsernameModal = ({ user, ...props }: ChangeUsernameModalProps) => {
  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState('');

  const usernameRef = useRef<HTMLInputElement>(null);
  const status = useUsernameCheck(username, user.username);

  const { submit, isPending, fieldErrors } = useFormSubmit(
    () => client.account.updateAccount({ username, password }),
    props.onClose,
  );

  // Again when it comes back from behind a captcha.
  useEffect(() => {
    if (props.transitionState === ModalTransitionState.ENTERED) {
      usernameRef.current?.focus();
    }
  }, [props.transitionState]);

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
          maxLength={MAX_USERNAME_LENGTH}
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
