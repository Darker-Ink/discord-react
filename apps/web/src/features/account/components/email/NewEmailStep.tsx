import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import { Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit, getFieldErrors } from '@/features/modals';
import { PasswordField } from '@/features/account/components/PasswordField';
import { EMAIL_PICTURE } from '@/features/account/lib/artwork';
import { client } from '@/shared/lib/client';

interface NewEmailStepProps extends ModalRenderProps {
  emailToken?: string;
  onBack?: () => void;

  /** The old email has to be verified again. */
  onTokenExpired: () => void;

  onNext: (email: string) => void;
}

export const NewEmailStep = ({ emailToken, onBack, onTokenExpired, onNext, ...props }: NewEmailStepProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const save = async () => {
    try {
      await client.account.updateAccount({ email, email_token: emailToken, password });
      onNext(email);
    } catch (error) {
      if (getFieldErrors(error).email_token) {
        onTokenExpired();
      }

      throw error;
    }
  };

  const form = useFormSubmit(save);

  return (
    <FormModalFrame
      {...props}
      // Only the fields say what's wrong.
      form={{ ...form, error: undefined }}
      graphic={EMAIL_PICTURE}
      title={intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_TITLE_DESKTOP)}
      subtitle={intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_PROMPT_DESKTOP)}
      submitText={intl.string(t.DONE)}
      cancelText={intl.string(onBack ? t.BACK : t.CANCEL)}
      onCancel={onBack}
    >
      <Stack gap={20}>
        <TextInput
          label={intl.string(t.EMAIL)}
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          error={form.fieldErrors.email}
          onChange={setEmail}
        />

        <PasswordField
          label={intl.string(t.USER_SETTINGS_LABEL_CURRENT_PASSWORD)}
          value={password}
          error={form.fieldErrors.password}
          onChange={setPassword}
        />
      </Stack>
    </FormModalFrame>
  );
};
