import { useState } from 'react';
import { Stack, TextButton, TextInput, type ModalRenderProps } from 'discord-mana';
import { AccountFormModal } from '@/features/account/components/form/AccountFormModal';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { useResend } from '@/features/account/hooks/useResend';
import type { BackupCode } from '@/features/account/lib/mfa';
import { getBackupCodes, sendBackupCodesKey } from '@/features/account/lib/mfaActions';

export interface BackupCodesKeyModalProps extends ModalRenderProps {
  /** For sending another key. */
  password: string;

  nonce: string;
  onCodes: (codes: BackupCode[]) => void;
}

/** Asks for the key that was emailed, and gives the backup codes. */
export const BackupCodesKeyModal = ({ password, nonce: firstNonce, onCodes, ...props }: BackupCodesKeyModalProps) => {
  const [key, setKey] = useState('');
  const [nonce, setNonce] = useState(firstNonce);

  const form = useFormSubmit(async () => onCodes(await getBackupCodes(key.trim(), nonce)), props.onClose);

  const { resend } = useResend(async () => {
    const nonces = await sendBackupCodesKey(password);

    setNonce(nonces.nonce);
  }, 'Verification email resent, please check your email.');

  return (
    <AccountFormModal
      {...props}
      form={{ ...form, error: undefined }}
      title="Enter Verification Key"
      subtitle="As an added security measure, please enter the key we just sent to your email address. You should see it in a minute or two."
      submitText="Submit"
      canSubmit={key.trim() !== ''}
    >
      <Stack gap={8}>
        <TextInput
          label="Verification key"
          autoComplete="one-time-code"
          autoFocus
          maxLength={8}
          value={key}
          error={form.fieldErrors.key ?? form.error}
          onChange={setKey}
        />

        <TextButton textVariant="body-sm/normal" text="Don't see an email? Resend it." onClick={() => void resend()} />
      </Stack>
    </AccountFormModal>
  );
};
