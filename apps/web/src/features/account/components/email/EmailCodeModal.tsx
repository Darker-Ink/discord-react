import { useState } from 'react';
import { Stack, TextButton, TextInput, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { AccountFormModal } from '@/features/account/components/form/AccountFormModal';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { useResend } from '@/features/account/hooks/useResend';
import { EMAIL_ARTWORK } from '@/features/account/lib/artwork';

export interface EmailCodeModalProps extends ModalRenderProps {
  title?: string;
  submitText?: string;
  submitVariant?: ModalAction['variant'];
  cancelText?: string | null;

  onSubmit: (code: string) => unknown;

  /** Sends another code. */
  onResend: () => Promise<unknown>;

  /** Closes the modal when it's left out. */
  onSuccess?: () => void;
}

/** Asks for the code that was just emailed. */
export const EmailCodeModal = ({
  title = 'Enter code',
  submitText = 'Next',
  onSubmit,
  onResend,
  onSuccess,
  ...props
}: EmailCodeModalProps) => {
  const [code, setCode] = useState('');
  const form = useFormSubmit(() => onSubmit(code.trim()), onSuccess ?? props.onClose);
  const { resend } = useResend(onResend, 'Verification code sent.');

  return (
    <AccountFormModal
      {...props}
      form={{ ...form, error: undefined }}
      graphic={EMAIL_ARTWORK}
      title={title}
      subtitle="Check your email: we sent you a verification code. Enter it here to verify you’re really you."
      submitText={submitText}
      canSubmit={code.trim() !== ''}
    >
      <Stack gap={8}>
        <TextInput
          label="Verification Code"
          autoComplete="one-time-code"
          autoFocus
          value={code}
          error={form.fieldErrors.code ?? form.error}
          onChange={setCode}
        />

        <TextButton
          textVariant="body-sm/normal"
          text="Didn’t receive a code or it expired? Resend it."
          onClick={() => void resend()}
        />
      </Stack>
    </AccountFormModal>
  );
};
