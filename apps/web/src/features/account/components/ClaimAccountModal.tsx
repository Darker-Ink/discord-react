import { useState } from 'react';
import { ExpressiveModal, TextInput, type ModalRenderProps } from 'discord-mana';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { updateAccount } from '@/features/account/lib/actions';
import { EMAIL_ARTWORK } from '@/features/account/lib/artwork';
import { AccountFormModal } from './form/AccountFormModal';
import { PasswordField } from './form/PasswordField';

/** Gives an account that was made without an email a way to log in again. */
export const ClaimAccountModal = (props: ModalRenderProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isClaimed, setIsClaimed] = useState(false);

  const claim = () => updateAccount({ email, password });
  const form = useFormSubmit(claim, () => setIsClaimed(true));

  if (isClaimed) {
    return (
      <ExpressiveModal
        {...props}
        graphic={EMAIL_ARTWORK}
        title="Finish signing up"
        subtitle={
          <>
            Thanks! We've sent a confirmation link to: <strong>{email}</strong>
          </>
        }
        actions={[{ text: 'Okay', variant: 'primary', onClick: props.onClose }]}
      />
    );
  }

  return (
    <AccountFormModal
      {...props}
      form={form}
      graphic={EMAIL_ARTWORK}
      title="Finish signing up"
      subtitle="Claim your account by entering an email and password."
      submitText="Claim Account"
      canSubmit={email !== '' && password !== ''}
      cancelText={null}
    >
      <TextInput
        label="Email"
        type="email"
        autoComplete="email"
        autoFocus
        value={email}
        error={form.fieldErrors.email}
        disabled={form.isPending}
        onChange={setEmail}
      />

      <PasswordField
        autoComplete="new-password"
        value={password}
        error={form.fieldErrors.password}
        disabled={form.isPending}
        onChange={setPassword}
      />
    </AccountFormModal>
  );
};
