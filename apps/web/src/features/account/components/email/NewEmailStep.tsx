import { useState } from 'react';
import { Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { AccountFormModal } from '@/features/account/components/form/AccountFormModal';
import { PasswordField } from '@/features/account/components/form/PasswordField';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { updateAccount } from '@/features/account/lib/actions';
import { EMAIL_ARTWORK } from '@/features/account/lib/artwork';
import { FormError } from '@/features/account/lib/FormError';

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
      await updateAccount({ email, email_token: emailToken, password });
      onNext(email);
    } catch (error) {
      if (error instanceof FormError && error.fields.email_token) {
        onTokenExpired();
      }

      throw error;
    }
  };

  const form = useFormSubmit(save);

  return (
    <AccountFormModal
      {...props}
      form={form}
      graphic={EMAIL_ARTWORK}
      title="Enter an email address"
      subtitle="Enter a new email address and your existing password."
      submitText="Done"
      canSubmit={email !== '' && password !== ''}
      cancelText={onBack ? 'Back' : 'Cancel'}
      onCancel={onBack}
    >
      <Stack gap={20}>
        <TextInput
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          error={form.fieldErrors.email}
          onChange={setEmail}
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
